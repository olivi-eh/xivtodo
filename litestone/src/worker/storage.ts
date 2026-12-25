import {
  characterCollections,
  characters,
  createDb,
  scrapeJobs,
  type Database,
} from "@xivtodo/db";
import type { BatchItem } from "drizzle-orm/batch";
import { eq } from "drizzle-orm";
import type { StoredCollections } from "../core/merge.js";
import type { CharacterScrapeResult } from "../core/types.js";

export interface JobFailureInfo {
  code: string;
  message: string;
  /** True when Lodestone returned 404 (character deleted or nonexistent). */
  isInvalid?: boolean;
}

/**
 * Persistence boundary for ScrapeWorkflow.
 *
 * Uses `D1ScrapeStorage` when `env.DB` is bound (local dev, staging, production),
 * `MemoryScrapeStorage` in unit tests, and `NoopScrapeStorage` in spike/standalone mode.
 */
export interface ScrapeStorage {
  markJobRunning(jobId: string, workflowInstanceId: string): Promise<void>;
  getStoredCollections(characterId: number): Promise<StoredCollections | null>;
  saveCharacterScrape(jobId: string, result: CharacterScrapeResult): Promise<void>;
  markJobFailed(jobId: string, characterId: number, error: JobFailureInfo): Promise<void>;
}

export class NoopScrapeStorage implements ScrapeStorage {
  async markJobRunning(_jobId: string, _workflowInstanceId: string): Promise<void> {}
  async getStoredCollections(_characterId: number): Promise<StoredCollections | null> {
    return null;
  }
  async saveCharacterScrape(_jobId: string, _result: CharacterScrapeResult): Promise<void> {}
  async markJobFailed(_jobId: string, _characterId: number, _error: JobFailureInfo): Promise<void> {}
}

export class D1ScrapeStorage implements ScrapeStorage {
  private readonly db: Database;

  constructor(d1: D1Database) {
    this.db = createDb(d1);
  }

  async markJobRunning(jobId: string, workflowInstanceId: string): Promise<void> {
    const now = Math.floor(Date.now() / 1000);
    await this.db
      .update(scrapeJobs)
      .set({
        status: "running",
        workflowInstanceId,
        updatedAt: now,
      })
      .where(eq(scrapeJobs.id, jobId));
  }

  async getStoredCollections(characterId: number): Promise<StoredCollections | null> {
    const [charRows, collectionRows] = await Promise.all([
      this.db
        .select({
          lastScrapedAt: characters.lastScrapedAt,
          achievementsPrivate: characters.achievementsPrivate,
          totalAchievements: characters.totalAchievements,
          totalAchievementPoints: characters.totalAchievementPoints,
          playingSince: characters.playingSince,
        })
        .from(characters)
        .where(eq(characters.lodestoneId, characterId)),
      this.db
        .select({
          kind: characterCollections.kind,
          data: characterCollections.data,
        })
        .from(characterCollections)
        .where(eq(characterCollections.lodestoneId, characterId)),
    ]);

    const charRow = charRows[0];
    if (!charRow || charRow.lastScrapedAt === null) {
      return null;
    }

    let mounts: number[] = [];
    let minions: number[] = [];
    let achievementMap: Record<string, number> | null = null;

    for (const row of collectionRows) {
      if (row.kind === "mounts" && Array.isArray(row.data)) {
        mounts = row.data;
      } else if (row.kind === "minions" && Array.isArray(row.data)) {
        minions = row.data;
      } else if (row.kind === "achievements" && !Array.isArray(row.data)) {
        achievementMap = row.data;
      }
    }

    return {
      achievements:
        achievementMap !== null || charRow.achievementsPrivate
          ? {
              private: charRow.achievementsPrivate,
              totalAchievements: charRow.totalAchievements,
              totalAchievementPoints: charRow.totalAchievementPoints,
              achievements: achievementMap ?? {},
              playingSince: charRow.playingSince,
            }
          : null,
      mounts,
      minions,
    };
  }

  async saveCharacterScrape(jobId: string, result: CharacterScrapeResult): Promise<void> {
    const now = Math.floor(Date.now() / 1000);
    const { profile, jobLevels, exploratoryLevels, achievements, mounts, minions, scrapedAt } = result;

    const characterValues = {
      lodestoneId: profile.lodestoneId,
      name: profile.name,
      world: profile.world,
      dc: profile.dc,
      avatar: profile.avatar,
      portrait: profile.portrait,
      bio: profile.bio,
      nameday: profile.nameday,
      gender: profile.gender,
      raceId: profile.raceId,
      tribeId: profile.tribeId,
      guardianId: profile.guardianId,
      townId: profile.townId,
      freeCompanyId: profile.freeCompanyId,
      freeCompanyName: profile.freeCompanyName,
      grandCompanyId: profile.grandCompanyId,
      grandCompanyRankId: profile.grandCompanyRankId,
      jobLevels,
      ...(exploratoryLevels !== null ? { exploratoryLevels } : {}),
      profilePublic: profile.profilePublic,
      ...(achievements
        ? {
            achievementsPrivate: achievements.private,
            totalAchievements: achievements.totalAchievements,
            totalAchievementPoints: achievements.totalAchievementPoints,
            playingSince: achievements.playingSince,
          }
        : {}),
      lastScrapedAt: scrapedAt,
      isInvalid: false,
    };

    const upsertCharacter = this.db
      .insert(characters)
      .values(characterValues)
      .onConflictDoUpdate({
        target: characters.lodestoneId,
        set: {
          name: characterValues.name,
          world: characterValues.world,
          dc: characterValues.dc,
          avatar: characterValues.avatar,
          portrait: characterValues.portrait,
          bio: characterValues.bio,
          nameday: characterValues.nameday,
          gender: characterValues.gender,
          raceId: characterValues.raceId,
          tribeId: characterValues.tribeId,
          guardianId: characterValues.guardianId,
          townId: characterValues.townId,
          freeCompanyId: characterValues.freeCompanyId,
          freeCompanyName: characterValues.freeCompanyName,
          grandCompanyId: characterValues.grandCompanyId,
          grandCompanyRankId: characterValues.grandCompanyRankId,
          jobLevels: characterValues.jobLevels,
          ...(exploratoryLevels !== null ? { exploratoryLevels } : {}),
          profilePublic: characterValues.profilePublic,
          ...(achievements
            ? {
                achievementsPrivate: achievements.private,
                totalAchievements: achievements.totalAchievements,
                totalAchievementPoints: achievements.totalAchievementPoints,
                playingSince: achievements.playingSince,
              }
            : {}),
          lastScrapedAt: characterValues.lastScrapedAt,
          isInvalid: false,
        },
      });

    const collectionUpserts: BatchItem<"sqlite">[] = [];

    if (mounts) {
      collectionUpserts.push(
        this.db
          .insert(characterCollections)
          .values({
            lodestoneId: profile.lodestoneId,
            kind: "mounts",
            data: mounts.ids,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [characterCollections.lodestoneId, characterCollections.kind],
            set: { data: mounts.ids, updatedAt: now },
          }),
      );
    }

    if (minions) {
      collectionUpserts.push(
        this.db
          .insert(characterCollections)
          .values({
            lodestoneId: profile.lodestoneId,
            kind: "minions",
            data: minions.ids,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [characterCollections.lodestoneId, characterCollections.kind],
            set: { data: minions.ids, updatedAt: now },
          }),
      );
    }

    if (achievements) {
      collectionUpserts.push(
        this.db
          .insert(characterCollections)
          .values({
            lodestoneId: profile.lodestoneId,
            kind: "achievements",
            data: achievements.achievements,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [characterCollections.lodestoneId, characterCollections.kind],
            set: { data: achievements.achievements, updatedAt: now },
          }),
      );
    }

    const markJobDone = this.db
      .update(scrapeJobs)
      .set({
        status: "done",
        errorCode: null,
        errorMessage: null,
        updatedAt: now,
        completedAt: now,
      })
      .where(eq(scrapeJobs.id, jobId));

    await this.db.batch([upsertCharacter, ...collectionUpserts, markJobDone]);
  }

  async markJobFailed(jobId: string, characterId: number, error: JobFailureInfo): Promise<void> {
    const now = Math.floor(Date.now() / 1000);
    const markJob = this.db
      .update(scrapeJobs)
      .set({
        status: "failed",
        errorCode: error.code,
        errorMessage: error.message,
        updatedAt: now,
        completedAt: now,
      })
      .where(eq(scrapeJobs.id, jobId));

    if (error.isInvalid) {
      const markInvalid = this.db
        .update(characters)
        .set({ isInvalid: true })
        .where(eq(characters.lodestoneId, characterId));
      await this.db.batch([markJob, markInvalid]);
      return;
    }

    await markJob;
  }
}

export interface MemoryJobRecord {
  jobId: string;
  status: "running" | "done" | "failed";
  workflowInstanceId?: string;
  characterId?: number;
  error?: JobFailureInfo;
}

export class MemoryScrapeStorage implements ScrapeStorage {
  readonly jobs = new Map<string, MemoryJobRecord>();
  readonly characters = new Map<number, CharacterScrapeResult>();
  readonly invalidCharacters = new Set<number>();

  async markJobRunning(jobId: string, workflowInstanceId: string): Promise<void> {
    this.jobs.set(jobId, { jobId, status: "running", workflowInstanceId });
  }

  async getStoredCollections(characterId: number): Promise<StoredCollections | null> {
    const existing = this.characters.get(characterId);
    if (!existing) return null;
    return {
      achievements: existing.achievements,
      mounts: existing.mounts?.ids ?? [],
      minions: existing.minions?.ids ?? [],
    };
  }

  async saveCharacterScrape(jobId: string, result: CharacterScrapeResult): Promise<void> {
    this.characters.set(result.profile.lodestoneId, result);
    this.invalidCharacters.delete(result.profile.lodestoneId);
    const prev = this.jobs.get(jobId);
    this.jobs.set(jobId, {
      ...prev,
      jobId,
      characterId: result.profile.lodestoneId,
      status: "done",
    });
  }

  async markJobFailed(jobId: string, characterId: number, error: JobFailureInfo): Promise<void> {
    if (error.isInvalid) {
      this.invalidCharacters.add(characterId);
    }
    const prev = this.jobs.get(jobId);
    this.jobs.set(jobId, {
      ...prev,
      jobId,
      characterId,
      status: "failed",
      error,
    });
  }
}

export function createScrapeStorage(env: Env): ScrapeStorage {
  if (env.DB) {
    return new D1ScrapeStorage(env.DB);
  }
  return new NoopScrapeStorage();
}
