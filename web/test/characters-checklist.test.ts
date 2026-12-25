import { characterCollections, characters, createDb, scrapeJobs } from "@xivtodo/db";
import { applyD1Migrations, env } from "cloudflare:test";
import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import { UpdateEncountersSchema } from "../shared/schemas/characters";
import { getUserBootstrap } from "../server/services/account";
import {
  addCharacterForUser,
  enqueueCharacterScrape,
  getPublicCharacterProfile,
  getScrapeJobForUser,
  getTrackedCharacterDetail,
  MANUAL_REFRESH_COOLDOWN_SECONDS,
  removeCharacterForUser,
  reorderUserCharacters,
  updateCharacterEncounters,
  updateCharacterVisibility,
  verifyCharacterClaim,
} from "../server/services/characters";
import {
  createChecklistItem,
  deleteChecklistItem,
  patchChecklistItem,
  replaceChecklist,
} from "../server/services/checklist";
import type { LitestoneServiceBinding, ScrapeQueueMessage } from "../server/types/cloudflare";
import { resolveOAuthUser } from "../server/utils/oauth";
import { createSessionRecord, verifySessionToken } from "../server/utils/session";

function createFakeQueue() {
  const sent: ScrapeQueueMessage[] = [];
  const queue = {
    async send(body: ScrapeQueueMessage) {
      sent.push(body);
    },
  } as unknown as Queue<ScrapeQueueMessage>;
  return { queue, sent };
}

describe("Characters, scrape jobs, checklists, and public profiles", () => {
  beforeAll(async () => {
    await applyD1Migrations(env.DB, env.TEST_MIGRATIONS!);
  });

  it("enforces 8-character cap, scrape deduplication, refresh cooldown, and claim-gated public profiles", async () => {
    const db = createDb(env.DB);
    const { queue, sent } = createFakeQueue();
    const now = Math.floor(Date.UTC(2026, 11, 24, 16, 0, 0) / 1000);

    const u1Res = await resolveOAuthUser(
      db,
      "discord",
      { providerUserId: "char-u1", username: "u1", displayName: "User 1" },
      undefined,
      now,
    );
    const u2Res = await resolveOAuthUser(
      db,
      "discord",
      { providerUserId: "char-u2", username: "u2", displayName: "User 2" },
      undefined,
      now,
    );
    if (!u1Res.ok || !u2Res.ok) throw new Error("expected users");

    const s1 = await createSessionRecord(db, u1Res.userId, "Test", now);
    const auth1 = (await verifySessionToken(db, s1.token, now))!;

    // User 1 adds character 39761778 -> enqueues 1 scrape job
    const added1 = await addCharacterForUser(db, queue, u1Res.userId, 39761778, now);
    expect(added1.alreadyTracked).toBe(false);
    expect(added1.scrapeJob?.status).toBe("queued");
    expect(sent).toHaveLength(1);

    // User 2 adds the SAME character while job is still queued -> deduplicated, no second queue message
    const added2 = await addCharacterForUser(db, queue, u2Res.userId, 39761778, now + 5);
    expect(added2.scrapeJob?.id).toBe(added1.scrapeJob?.id);
    expect(sent).toHaveLength(1);

    // User 2 can poll the shared job because User 2 tracks 39761778
    const poll = await getScrapeJobForUser(db, u2Res.userId, added1.scrapeJob!.id);
    expect(poll.job.status).toBe("queued");

    // Simulate litestone completing the scrape
    await db.batch([
      db
        .update(characters)
        .set({
          name: "Jefferson Keycats",
          world: "Gilgamesh",
          dc: "Aether",
          avatar: "https://img2.finalfantasyxiv.com/f/avatar.jpg",
          jobLevels: { "19": 100 },
          exploratoryLevels: { eureka: 60, bozja: 25, occultCrescent: 20 },
          lastScrapedAt: now + 10,
        })
        .where(eq(characters.lodestoneId, 39761778)),
      db.insert(characterCollections).values([
        { lodestoneId: 39761778, kind: "mounts", data: [1, 2], updatedAt: now + 10 },
        { lodestoneId: 39761778, kind: "minions", data: [3], updatedAt: now + 10 },
        { lodestoneId: 39761778, kind: "achievements", data: { "789": 1600000000 }, updatedAt: now + 10 },
      ]),
      db
        .update(scrapeJobs)
        .set({ status: "done", updatedAt: now + 10, completedAt: now + 10 })
        .where(eq(scrapeJobs.id, added1.scrapeJob!.id)),
    ]);

    // Manual refresh within 20-min cooldown is blocked with 429
    await expect(
      enqueueCharacterScrape(db, queue, {
        lodestoneId: 39761778,
        userId: u1Res.userId,
        enforceCooldown: true,
        nowSec: now + 60,
      }),
    ).rejects.toMatchObject({ statusCode: 429 });

    // After cooldown expires, manual refresh succeeds
    const refreshed = await enqueueCharacterScrape(db, queue, {
      lodestoneId: 39761778,
      userId: u1Res.userId,
      enforceCooldown: true,
      nowSec: now + MANUAL_REFRESH_COOLDOWN_SECONDS + 20,
    });
    expect(refreshed.deduplicated).toBe(false);
    expect(sent).toHaveLength(2);

    // Public profile returns null before opt-in, and toggling visibility before claim fails with 403
    expect(await getPublicCharacterProfile(db, 39761778)).toBeNull();
    await expect(updateCharacterVisibility(db, u1Res.userId, 39761778, true)).rejects.toMatchObject({
      statusCode: 403,
    });

    // Claim verification via LitestoneService RPC
    const fakeLitestone: LitestoneServiceBinding = {
      async scrapeCharacter(characterId) {
        return {
          result: {
            profile: {
              lodestoneId: characterId,
              name: "Jefferson Keycats",
              world: "Gilgamesh",
              dc: "Aether",
              avatar: "https://img2.finalfantasyxiv.com/f/avatar.jpg",
              portrait: "https://img2.finalfantasyxiv.com/f/portrait.jpg",
              bio: `My bio includes ${auth1.user.claimCode}!`,
              profilePublic: true,
            },
            jobLevels: { "19": 100 },
            scrapedAt: now + 30,
          },
        };
      },
    };

    const claim = await verifyCharacterClaim(db, fakeLitestone, auth1.user, 39761778);
    expect(claim.verified).toBe(true);

    // Owner can opt in; public profile now returns shared data only (no checklists/encounters)
    await updateCharacterVisibility(db, u1Res.userId, 39761778, true);
    const pub = await getPublicCharacterProfile(db, 39761778);
    expect(pub?.character.name).toBe("Jefferson Keycats");
    expect(pub?.character.exploratoryLevels).toEqual({
      eureka: 60,
      bozja: 25,
      occultCrescent: 20,
    });
    expect(pub?.collections.mounts).toEqual([1, 2]);

    // Checklists (granular + bulk) & encounters
    const item = await createChecklistItem(
      db,
      u1Res.userId,
      39761778,
      { kind: "daily", itemKey: "roulette_expert", completed: true },
      now,
    );
    expect(item.completed).toBe(true);

    const unchecked = await patchChecklistItem(
      db,
      u1Res.userId,
      39761778,
      item.id,
      { completed: false, hidden: true },
      now + 10,
    );
    expect(unchecked.completed).toBe(false);
    expect(unchecked.hidden).toBe(true);

    await deleteChecklistItem(db, u1Res.userId, 39761778, item.id);
    const bulk = await replaceChecklist(
      db,
      u1Res.userId,
      39761778,
      {
        items: [
          {
            kind: "adhoc",
            itemKey: null,
            customLabel: "Buy raid food",
            position: 0,
            hidden: false,
            lastCompletedAt: now,
          },
        ],
      },
      now,
    );
    expect(bulk).toHaveLength(1);
    expect(bulk[0]?.completed).toBe(true);

    await updateCharacterEncounters(db, u1Res.userId, 39761778, [0, 101, 202]);
    const detail = await getTrackedCharacterDetail(db, u1Res.userId, 39761778, now + 20);
    expect(detail.character.exploratoryLevels).toEqual({
      eureka: 60,
      bozja: 25,
      occultCrescent: 20,
    });
    expect(detail.encounterIds).toEqual([0, 101, 202]);
    expect(detail.checklistItems).toHaveLength(1);

    // Enforce 8-character cap for User 1 (already has 1, add 7 more, 9th fails)
    for (let i = 1; i <= 7; i++) {
      await addCharacterForUser(db, queue, u1Res.userId, 10000 + i, now);
    }
    await expect(addCharacterForUser(db, queue, u1Res.userId, 99999, now)).rejects.toMatchObject({
      statusCode: 400,
    });

    // Reorder characters
    const orderedIds = [10007, 10006, 10005, 10004, 10003, 10002, 10001, 39761778];
    await reorderUserCharacters(db, u1Res.userId, orderedIds);
    const bootstrap = await getUserBootstrap(db, auth1.user, now);
    expect(bootstrap.characters.map((c) => c.lodestoneId)).toEqual(orderedIds);

    // Removing character from User 1 leaves shared character intact for User 2
    await removeCharacterForUser(db, u1Res.userId, 39761778);
    expect(await getPublicCharacterProfile(db, 39761778)).not.toBeNull();

    // UpdateEncountersSchema accepts UUID 0 (Sastasha) and deduplicates/sorts IDs
    expect(UpdateEncountersSchema.parse({ encounterIds: [202, 0, 101, 0] })).toEqual({
      encounterIds: [0, 101, 202],
    });
  });
});
