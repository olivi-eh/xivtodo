import {
  characterCollections,
  characters,
  checklistItems,
  scrapeJobs,
  userCharacters,
  type Database,
  type ScrapeJobMode,
} from "@xivtodo/db";
import type { BatchItem } from "drizzle-orm/batch";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { MAX_CHARACTERS_PER_USER } from "../../shared/schemas/characters";
import { isChecklistItemCompleted } from "../../shared/utils/resets";
import type { LitestoneServiceBinding, ScrapeQueueMessage } from "../types/cloudflare";
import type { AuthenticatedUser } from "../utils/session";
import { apiError } from "../utils/validation";
import { STALE_THRESHOLD_SECONDS } from "./account";

export const MANUAL_REFRESH_COOLDOWN_SECONDS = 20 * 60; // 20 minutes

export interface ScrapeJobSummary {
  id: string;
  lodestoneId: number;
  mode: ScrapeJobMode;
  status: "queued" | "running" | "done" | "failed";
  errorCode: string | null;
  errorMessage: string | null;
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
}

export async function assertUserTracksCharacter(
  db: Database,
  userId: string,
  lodestoneId: number,
) {
  const rows = await db
    .select()
    .from(userCharacters)
    .where(and(eq(userCharacters.userId, userId), eq(userCharacters.lodestoneId, lodestoneId)))
    .limit(1);

  const row = rows[0];
  if (!row) {
    throw apiError(404, "CHARACTER_NOT_TRACKED", "Character is not tracked by this account");
  }
  return row;
}

export async function enqueueCharacterScrape(
  db: Database,
  queue: Queue<ScrapeQueueMessage> | undefined,
  options: {
    lodestoneId: number;
    userId: string;
    mode?: ScrapeJobMode;
    enforceCooldown: boolean;
    nowSec?: number;
  },
): Promise<{ job: ScrapeJobSummary; deduplicated: boolean }> {
  const nowSec = options.nowSec ?? Math.floor(Date.now() / 1000);
  const mode = options.mode ?? "full";

  // Deduplicate across users: reuse any in-flight queued/running job for this character
  const existingActive = await db
    .select({
      id: scrapeJobs.id,
      lodestoneId: scrapeJobs.lodestoneId,
      mode: scrapeJobs.mode,
      status: scrapeJobs.status,
      errorCode: scrapeJobs.errorCode,
      errorMessage: scrapeJobs.errorMessage,
      createdAt: scrapeJobs.createdAt,
      updatedAt: scrapeJobs.updatedAt,
      completedAt: scrapeJobs.completedAt,
    })
    .from(scrapeJobs)
    .where(
      and(
        eq(scrapeJobs.lodestoneId, options.lodestoneId),
        inArray(scrapeJobs.status, ["queued", "running"]),
      ),
    )
    .orderBy(desc(scrapeJobs.createdAt))
    .limit(1);

  if (existingActive[0]) {
    return { job: existingActive[0], deduplicated: true };
  }

  if (options.enforceCooldown) {
    const [latestCharRows, latestJobRows] = await Promise.all([
      db
        .select({ lastScrapedAt: characters.lastScrapedAt })
        .from(characters)
        .where(eq(characters.lodestoneId, options.lodestoneId))
        .limit(1),
      db
        .select({ createdAt: scrapeJobs.createdAt, status: scrapeJobs.status })
        .from(scrapeJobs)
        .where(eq(scrapeJobs.lodestoneId, options.lodestoneId))
        .orderBy(desc(scrapeJobs.createdAt))
        .limit(1),
    ]);

    const lastScrapedAt = latestCharRows[0]?.lastScrapedAt ?? 0;
    const lastJobCreatedAt = latestJobRows[0]?.createdAt ?? 0;
    const mostRecentActivity = Math.max(lastScrapedAt, lastJobCreatedAt);
    const elapsed = nowSec - mostRecentActivity;

    if (mostRecentActivity > 0 && elapsed < MANUAL_REFRESH_COOLDOWN_SECONDS) {
      const retryAfterSeconds = MANUAL_REFRESH_COOLDOWN_SECONDS - elapsed;
      throw apiError(
        429,
        "REFRESH_COOLDOWN",
        `Character was refreshed recently. Try again in ${Math.ceil(retryAfterSeconds / 60)} minute(s).`,
        { retryAfterSeconds },
      );
    }
  }

  if (!queue) {
    throw apiError(503, "SCRAPE_QUEUE_MISSING", "Scrape queue binding is unavailable");
  }

  const jobId = crypto.randomUUID();
  const newJob: ScrapeJobSummary = {
    id: jobId,
    lodestoneId: options.lodestoneId,
    mode,
    status: "queued",
    errorCode: null,
    errorMessage: null,
    createdAt: nowSec,
    updatedAt: nowSec,
    completedAt: null,
  };

  await db.insert(scrapeJobs).values({
    id: jobId,
    lodestoneId: options.lodestoneId,
    requestedByUserId: options.userId,
    mode,
    status: "queued",
    createdAt: nowSec,
    updatedAt: nowSec,
  });

  await queue.send({
    jobId,
    characterId: options.lodestoneId,
    mode,
  });

  return { job: newJob, deduplicated: false };
}

export async function addCharacterForUser(
  db: Database,
  queue: Queue<ScrapeQueueMessage> | undefined,
  userId: string,
  lodestoneId: number,
  nowSec: number = Math.floor(Date.now() / 1000),
) {
  const tracked = await db
    .select({
      lodestoneId: userCharacters.lodestoneId,
      position: userCharacters.position,
    })
    .from(userCharacters)
    .where(eq(userCharacters.userId, userId));

  const alreadyTracked = tracked.some((row) => row.lodestoneId === lodestoneId);
  if (!alreadyTracked && tracked.length >= MAX_CHARACTERS_PER_USER) {
    throw apiError(
      400,
      "MAX_CHARACTERS_REACHED",
      `You can track at most ${MAX_CHARACTERS_PER_USER} characters`,
    );
  }

  if (!alreadyTracked) {
    const nextPosition = tracked.reduce((max, row) => Math.max(max, row.position), -1) + 1;
    await db.batch([
      db.insert(characters).values({ lodestoneId }).onConflictDoNothing(),
      db.insert(userCharacters).values({
        userId,
        lodestoneId,
        position: nextPosition,
        encounterIds: [],
        addedAt: nowSec,
      }),
    ]);
  }

  const [charRow] = await db
    .select()
    .from(characters)
    .where(eq(characters.lodestoneId, lodestoneId))
    .limit(1);

  const needsScrape =
    !charRow ||
    charRow.lastScrapedAt === null ||
    charRow.isInvalid ||
    nowSec - charRow.lastScrapedAt >= STALE_THRESHOLD_SECONDS;

  let scrapeJob: ScrapeJobSummary | null = null;
  if (needsScrape) {
    const enqueued = await enqueueCharacterScrape(db, queue, {
      lodestoneId,
      userId,
      mode: "full",
      enforceCooldown: false,
      nowSec,
    });
    scrapeJob = enqueued.job;
  }

  return {
    alreadyTracked,
    character: charRow
      ? {
          lodestoneId: charRow.lodestoneId,
          name: charRow.name,
          world: charRow.world,
          dc: charRow.dc,
          avatar: charRow.avatar,
          isPublic: charRow.isPublic,
          isVerifiedOwner: charRow.verifiedOwnerUserId === userId,
          lastScrapedAt: charRow.lastScrapedAt,
          isInvalid: charRow.isInvalid,
        }
      : null,
    scrapeJob,
  };
}

export async function getTrackedCharacterDetail(
  db: Database,
  userId: string,
  lodestoneId: number,
  nowSec: number = Math.floor(Date.now() / 1000),
) {
  const link = await assertUserTracksCharacter(db, userId, lodestoneId);

  const [charRows, collectionRows, checklistRows, activeJobRows] = await Promise.all([
    db.select().from(characters).where(eq(characters.lodestoneId, lodestoneId)).limit(1),
    db
      .select({
        kind: characterCollections.kind,
        data: characterCollections.data,
        updatedAt: characterCollections.updatedAt,
      })
      .from(characterCollections)
      .where(eq(characterCollections.lodestoneId, lodestoneId)),
    db
      .select()
      .from(checklistItems)
      .where(and(eq(checklistItems.userId, userId), eq(checklistItems.lodestoneId, lodestoneId)))
      .orderBy(asc(checklistItems.kind), asc(checklistItems.position)),
    db
      .select({
        id: scrapeJobs.id,
        lodestoneId: scrapeJobs.lodestoneId,
        mode: scrapeJobs.mode,
        status: scrapeJobs.status,
        errorCode: scrapeJobs.errorCode,
        errorMessage: scrapeJobs.errorMessage,
        createdAt: scrapeJobs.createdAt,
        updatedAt: scrapeJobs.updatedAt,
        completedAt: scrapeJobs.completedAt,
      })
      .from(scrapeJobs)
      .where(
        and(
          eq(scrapeJobs.lodestoneId, lodestoneId),
          inArray(scrapeJobs.status, ["queued", "running"]),
        ),
      )
      .orderBy(desc(scrapeJobs.createdAt))
      .limit(1),
  ]);

  const charRow = charRows[0];
  if (!charRow) {
    throw apiError(404, "CHARACTER_NOT_FOUND", "Character record not found");
  }

  let mounts: number[] = [];
  let minions: number[] = [];
  let achievements: Record<string, number> = {};

  for (const col of collectionRows) {
    if (col.kind === "mounts" && Array.isArray(col.data)) mounts = col.data;
    else if (col.kind === "minions" && Array.isArray(col.data)) minions = col.data;
    else if (col.kind === "achievements" && !Array.isArray(col.data)) achievements = col.data;
  }

  return {
    character: {
      lodestoneId: charRow.lodestoneId,
      name: charRow.name,
      world: charRow.world,
      dc: charRow.dc,
      avatar: charRow.avatar,
      portrait: charRow.portrait,
      bio: charRow.bio,
      nameday: charRow.nameday,
      gender: charRow.gender,
      raceId: charRow.raceId,
      tribeId: charRow.tribeId,
      guardianId: charRow.guardianId,
      townId: charRow.townId,
      freeCompanyId: charRow.freeCompanyId,
      freeCompanyName: charRow.freeCompanyName,
      grandCompanyId: charRow.grandCompanyId,
      grandCompanyRankId: charRow.grandCompanyRankId,
      jobLevels: charRow.jobLevels,
      exploratoryLevels: charRow.exploratoryLevels,
      profilePublic: charRow.profilePublic,
      achievementsPrivate: charRow.achievementsPrivate,
      totalAchievements: charRow.totalAchievements,
      totalAchievementPoints: charRow.totalAchievementPoints,
      playingSince: charRow.playingSince,
      isPublic: charRow.isPublic,
      isVerifiedOwner: charRow.verifiedOwnerUserId === userId,
      lastScrapedAt: charRow.lastScrapedAt,
      isInvalid: charRow.isInvalid,
      position: link.position,
      stale: charRow.lastScrapedAt === null || nowSec - charRow.lastScrapedAt >= STALE_THRESHOLD_SECONDS,
    },
    collections: {
      mounts,
      minions,
      achievements,
    },
    encounterIds: link.encounterIds,
    checklistItems: checklistRows.map((item) => ({
      ...item,
      completed: isChecklistItemCompleted(item.kind, item.lastCompletedAt, nowSec),
    })),
    activeScrapeJob: activeJobRows[0] ?? null,
  };
}

export async function removeCharacterForUser(
  db: Database,
  userId: string,
  lodestoneId: number,
): Promise<void> {
  const deleted = await db
    .delete(userCharacters)
    .where(and(eq(userCharacters.userId, userId), eq(userCharacters.lodestoneId, lodestoneId)))
    .returning({ lodestoneId: userCharacters.lodestoneId });

  if (deleted.length === 0) {
    throw apiError(404, "CHARACTER_NOT_TRACKED", "Character is not tracked by this account");
  }
}

export async function reorderUserCharacters(
  db: Database,
  userId: string,
  lodestoneIds: number[],
): Promise<void> {
  const tracked = await db
    .select({ lodestoneId: userCharacters.lodestoneId })
    .from(userCharacters)
    .where(eq(userCharacters.userId, userId));

  const trackedSet = new Set(tracked.map((row) => row.lodestoneId));
  if (
    trackedSet.size !== lodestoneIds.length ||
    lodestoneIds.some((id) => !trackedSet.has(id))
  ) {
    throw apiError(
      400,
      "INVALID_CHARACTER_ORDER",
      "Reorder list must contain exactly your tracked characters",
    );
  }

  const updates: BatchItem<"sqlite">[] = lodestoneIds.map((lodestoneId, index) =>
    db
      .update(userCharacters)
      .set({ position: index })
      .where(and(eq(userCharacters.userId, userId), eq(userCharacters.lodestoneId, lodestoneId))),
  );

  if (updates.length > 0) {
    const [first, ...rest] = updates;
    await db.batch([first!, ...rest]);
  }
}

export async function verifyCharacterClaim(
  db: Database,
  litestone: LitestoneServiceBinding | undefined,
  user: AuthenticatedUser,
  lodestoneId: number,
): Promise<{ verified: boolean }> {
  await assertUserTracksCharacter(db, user.id, lodestoneId);

  if (!litestone) {
    throw apiError(503, "LITESTONE_BINDING_MISSING", "Scraper service binding is unavailable");
  }

  const output = await litestone.scrapeCharacter(lodestoneId, "basic");
  const bio = output.result.profile.bio ?? "";
  const verified = bio.includes(user.claimCode);

  if (verified) {
    await db
      .update(characters)
      .set({
        verifiedOwnerUserId: user.id,
        bio,
      })
      .where(eq(characters.lodestoneId, lodestoneId));
  }

  return { verified };
}

export async function updateCharacterVisibility(
  db: Database,
  userId: string,
  lodestoneId: number,
  isPublic: boolean,
): Promise<{ lodestoneId: number; isPublic: boolean }> {
  await assertUserTracksCharacter(db, userId, lodestoneId);

  const [charRow] = await db
    .select({ verifiedOwnerUserId: characters.verifiedOwnerUserId })
    .from(characters)
    .where(eq(characters.lodestoneId, lodestoneId))
    .limit(1);

  if (!charRow) {
    throw apiError(404, "CHARACTER_NOT_FOUND", "Character not found");
  }

  if (charRow.verifiedOwnerUserId !== userId) {
    throw apiError(
      403,
      "CLAIM_VERIFICATION_REQUIRED",
      "Verify character ownership via your Lodestone bio before changing public visibility",
    );
  }

  await db
    .update(characters)
    .set({ isPublic })
    .where(eq(characters.lodestoneId, lodestoneId));

  return { lodestoneId, isPublic };
}

export async function updateCharacterEncounters(
  db: Database,
  userId: string,
  lodestoneId: number,
  encounterIds: number[],
): Promise<{ encounterIds: number[] }> {
  await assertUserTracksCharacter(db, userId, lodestoneId);

  await db
    .update(userCharacters)
    .set({ encounterIds })
    .where(and(eq(userCharacters.userId, userId), eq(userCharacters.lodestoneId, lodestoneId)));

  return { encounterIds };
}

export async function getScrapeJobForUser(db: Database, userId: string, jobId: string) {
  const [job] = await db
    .select({
      id: scrapeJobs.id,
      lodestoneId: scrapeJobs.lodestoneId,
      requestedByUserId: scrapeJobs.requestedByUserId,
      mode: scrapeJobs.mode,
      status: scrapeJobs.status,
      errorCode: scrapeJobs.errorCode,
      errorMessage: scrapeJobs.errorMessage,
      createdAt: scrapeJobs.createdAt,
      updatedAt: scrapeJobs.updatedAt,
      completedAt: scrapeJobs.completedAt,
    })
    .from(scrapeJobs)
    .where(eq(scrapeJobs.id, jobId))
    .limit(1);

  if (!job) {
    throw apiError(404, "SCRAPE_JOB_NOT_FOUND", "Scrape job not found");
  }

  if (job.requestedByUserId !== userId) {
    // Allow polling if the user tracks this character (e.g., deduplicated cross-user scrape)
    await assertUserTracksCharacter(db, userId, job.lodestoneId);
  }

  let characterSummary = null;
  if (job.status === "done") {
    const [charRow] = await db
      .select({
        lodestoneId: characters.lodestoneId,
        name: characters.name,
        world: characters.world,
        dc: characters.dc,
        avatar: characters.avatar,
        lastScrapedAt: characters.lastScrapedAt,
        isInvalid: characters.isInvalid,
      })
      .from(characters)
      .where(eq(characters.lodestoneId, job.lodestoneId))
      .limit(1);
    characterSummary = charRow ?? null;
  }

  return {
    job: {
      id: job.id,
      lodestoneId: job.lodestoneId,
      mode: job.mode,
      status: job.status,
      errorCode: job.errorCode,
      errorMessage: job.errorMessage,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      completedAt: job.completedAt,
    },
    character: characterSummary,
  };
}

/**
 * Unauthenticated read-only query for opt-in public `/character/:id` pages.
 * Serves ONLY characters already in D1 with `isPublic = true` and `isInvalid = false`.
 * Never enqueues scrapes.
 */
export async function getPublicCharacterProfile(db: Database, lodestoneId: number) {
  const [charRow] = await db
    .select()
    .from(characters)
    .where(
      and(
        eq(characters.lodestoneId, lodestoneId),
        eq(characters.isPublic, true),
        eq(characters.isInvalid, false),
      ),
    )
    .limit(1);

  if (!charRow || charRow.lastScrapedAt === null) {
    return null;
  }

  const collectionRows = await db
    .select({
      kind: characterCollections.kind,
      data: characterCollections.data,
    })
    .from(characterCollections)
    .where(eq(characterCollections.lodestoneId, lodestoneId));

  let mounts: number[] = [];
  let minions: number[] = [];
  let achievements: Record<string, number> = {};

  for (const col of collectionRows) {
    if (col.kind === "mounts" && Array.isArray(col.data)) mounts = col.data;
    else if (col.kind === "minions" && Array.isArray(col.data)) minions = col.data;
    else if (col.kind === "achievements" && !Array.isArray(col.data)) achievements = col.data;
  }

  return {
    character: {
      lodestoneId: charRow.lodestoneId,
      name: charRow.name,
      world: charRow.world,
      dc: charRow.dc,
      avatar: charRow.avatar,
      portrait: charRow.portrait,
      nameday: charRow.nameday,
      gender: charRow.gender,
      raceId: charRow.raceId,
      tribeId: charRow.tribeId,
      guardianId: charRow.guardianId,
      townId: charRow.townId,
      freeCompanyId: charRow.freeCompanyId,
      freeCompanyName: charRow.freeCompanyName,
      grandCompanyId: charRow.grandCompanyId,
      grandCompanyRankId: charRow.grandCompanyRankId,
      jobLevels: charRow.jobLevels,
      exploratoryLevels: charRow.exploratoryLevels,
      profilePublic: charRow.profilePublic,
      achievementsPrivate: charRow.achievementsPrivate,
      totalAchievements: charRow.totalAchievements,
      totalAchievementPoints: charRow.totalAchievementPoints,
      playingSince: charRow.playingSince,
      lastScrapedAt: charRow.lastScrapedAt,
    },
    collections: {
      mounts,
      minions,
      achievements,
    },
  };
}
