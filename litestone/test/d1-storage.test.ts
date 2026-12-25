import {
  characterCollections,
  characters,
  createDb,
  DEFAULT_USER_SETTINGS,
  scrapeJobs,
  sessions,
  users,
} from "@xivtodo/db";
import { applyD1Migrations, env } from "cloudflare:test";
import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import type { CharacterScrapeResult } from "../src/core/types.js";
import { runHousekeeping } from "../src/worker/housekeeping.js";
import { D1ScrapeStorage } from "../src/worker/storage.js";

function makeSampleResult(overrides?: Partial<CharacterScrapeResult>): CharacterScrapeResult {
  return {
    profile: {
      lodestoneId: 39761778,
      name: "Sample Adventurer",
      world: "Gilgamesh",
      dc: "Aether",
      avatar: "https://img2.finalfantasyxiv.com/f/avatar.jpg",
      portrait: "https://img2.finalfantasyxiv.com/f/portrait.jpg",
      bio: "xivtodo-test",
      profilePublic: true,
      raceId: 1,
      tribeId: 2,
      gender: 1,
      nameday: "1st Sun of the 1st Astral Moon",
      guardianId: 3,
      townId: 1,
      freeCompanyId: "fc123",
      freeCompanyName: "Test FC",
      grandCompanyId: 2,
      grandCompanyRankId: 9,
    },
    jobLevels: { "19": 100, "24": 90 },
    exploratoryLevels: { eureka: 60, bozja: 25, occultCrescent: 20 },
    achievements: {
      private: false,
      totalAchievements: 2,
      totalAchievementPoints: 20,
      achievements: { "789": 1600000000, "1000": 1700000000 },
      playingSince: 1600000000,
    },
    mounts: { ids: [1, 5, 12], unmappedNames: [] },
    minions: { ids: [2, 8], unmappedNames: [] },
    scrapedAt: 1750000000,
    ...overrides,
  };
}

describe("D1ScrapeStorage", () => {
  beforeAll(async () => {
    if (!env.DB || !env.TEST_MIGRATIONS) {
      throw new Error("DB and TEST_MIGRATIONS bindings are required");
    }
    await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
  });

  it("persists scrape lifecycle, collections, and preserves ownership flags on update", async () => {
    const d1 = env.DB!;
    const db = createDb(d1);
    const storage = new D1ScrapeStorage(d1);
    const jobId = "job-d1-test-1";
    const now = Math.floor(Date.now() / 1000);

    // Seed a queued job and pre-existing opted-in character stub
    await db.insert(characters).values({
      lodestoneId: 39761778,
      isPublic: true,
    });
    await db.insert(scrapeJobs).values({
      id: jobId,
      lodestoneId: 39761778,
      mode: "full",
      status: "queued",
      createdAt: now,
      updatedAt: now,
    });

    // Unscraped stub returns null for stored collections
    expect(await storage.getStoredCollections(39761778)).toBeNull();

    // Mark running
    await storage.markJobRunning(jobId, "wf-instance-1");
    const [runningJob] = await db.select().from(scrapeJobs).where(eq(scrapeJobs.id, jobId));
    expect(runningJob?.status).toBe("running");
    expect(runningJob?.workflowInstanceId).toBe("wf-instance-1");

    // Persist scrape result
    const result = makeSampleResult();
    await storage.saveCharacterScrape(jobId, result);

    const [savedChar] = await db
      .select()
      .from(characters)
      .where(eq(characters.lodestoneId, 39761778));
    expect(savedChar?.name).toBe("Sample Adventurer");
    expect(savedChar?.jobLevels).toEqual({ "19": 100, "24": 90 });
    expect(savedChar?.exploratoryLevels).toEqual({ eureka: 60, bozja: 25, occultCrescent: 20 });
    expect(savedChar?.isPublic).toBe(true); // Preserved across scrape upsert
    expect(savedChar?.lastScrapedAt).toBe(1750000000);

    const [doneJob] = await db.select().from(scrapeJobs).where(eq(scrapeJobs.id, jobId));
    expect(doneJob?.status).toBe("done");
    expect(doneJob?.completedAt).not.toBeNull();

    // Read back stored collections for monotonic merge
    const stored = await storage.getStoredCollections(39761778);
    expect(stored).toEqual({
      achievements: {
        private: false,
        totalAchievements: 2,
        totalAchievementPoints: 20,
        achievements: { "789": 1600000000, "1000": 1700000000 },
        playingSince: 1600000000,
      },
      mounts: [1, 5, 12],
      minions: [2, 8],
    });

    const cols = await db
      .select()
      .from(characterCollections)
      .where(eq(characterCollections.lodestoneId, 39761778));
    expect(cols).toHaveLength(3);
  });

  it("marks job failed and flags character isInvalid on 404 errors", async () => {
    const d1 = env.DB!;
    const db = createDb(d1);
    const storage = new D1ScrapeStorage(d1);
    const jobId = "job-d1-test-404";
    const now = Math.floor(Date.now() / 1000);

    await db.insert(characters).values({ lodestoneId: 99999999 });
    await db.insert(scrapeJobs).values({
      id: jobId,
      lodestoneId: 99999999,
      mode: "full",
      status: "running",
      createdAt: now,
      updatedAt: now,
    });

    await storage.markJobFailed(jobId, 99999999, {
      code: "CHARACTER_NOT_FOUND",
      message: "Lodestone character 99999999 not found (404)",
      isInvalid: true,
    });

    const [failedJob] = await db.select().from(scrapeJobs).where(eq(scrapeJobs.id, jobId));
    expect(failedJob?.status).toBe("failed");
    expect(failedJob?.errorCode).toBe("CHARACTER_NOT_FOUND");

    const [invalidChar] = await db
      .select()
      .from(characters)
      .where(eq(characters.lodestoneId, 99999999));
    expect(invalidChar?.isInvalid).toBe(true);
  });

  it("prunes expired sessions, fails stuck jobs, and deletes old terminal jobs in runHousekeeping", async () => {
    const d1 = env.DB!;
    const db = createDb(d1);
    const now = 1_800_000_000;
    const userId = "00000000-0000-4000-8000-000000000099";

    await db.insert(users).values({
      id: userId,
      displayName: "Housekeeping User",
      claimCode: "xivtodo-housekeep",
      settings: DEFAULT_USER_SETTINGS,
      createdAt: now - 100_000,
      updatedAt: now - 100_000,
    });

    await db.insert(sessions).values([
      {
        idHash: "expired-session-hash",
        userId,
        deviceLabel: "Old Browser",
        lastUsedAt: now - 10_000,
        expiresAt: now - 60,
        createdAt: now - 20_000,
      },
      {
        idHash: "active-session-hash",
        userId,
        deviceLabel: "Current Browser",
        lastUsedAt: now - 60,
        expiresAt: now + 86400,
        createdAt: now - 120,
      },
    ]);

    await db.insert(scrapeJobs).values([
      {
        id: "job-stuck-running",
        lodestoneId: 1001,
        mode: "full",
        status: "running",
        createdAt: now - 7200,
        updatedAt: now - 3700,
      },
      {
        id: "job-fresh-queued",
        lodestoneId: 1002,
        mode: "full",
        status: "queued",
        createdAt: now - 300,
        updatedAt: now - 300,
      },
      {
        id: "job-old-done",
        lodestoneId: 1003,
        mode: "full",
        status: "done",
        createdAt: now - 31 * 86400,
        updatedAt: now - 31 * 86400,
        completedAt: now - 31 * 86400,
      },
      {
        id: "job-recent-done",
        lodestoneId: 1004,
        mode: "full",
        status: "done",
        createdAt: now - 2 * 86400,
        updatedAt: now - 2 * 86400,
        completedAt: now - 2 * 86400,
      },
    ]);

    const report = await runHousekeeping({ DB: d1 }, now);
    expect(report.skipped).toBe(false);
    expect(report.expiredSessionsDeleted).toBe(1);
    expect(report.stuckJobsFailed).toBe(1);
    expect(report.oldJobsDeleted).toBe(1);

    expect(
      await db.select().from(sessions).where(eq(sessions.idHash, "expired-session-hash")),
    ).toHaveLength(0);
    expect(
      await db.select().from(sessions).where(eq(sessions.idHash, "active-session-hash")),
    ).toHaveLength(1);

    const [stuckAfter] = await db
      .select()
      .from(scrapeJobs)
      .where(eq(scrapeJobs.id, "job-stuck-running"));
    expect(stuckAfter?.status).toBe("failed");
    expect(stuckAfter?.errorCode).toBe("WORKFLOW_TIMEOUT");

    const [freshAfter] = await db
      .select()
      .from(scrapeJobs)
      .where(eq(scrapeJobs.id, "job-fresh-queued"));
    expect(freshAfter?.status).toBe("queued");

    expect(await db.select().from(scrapeJobs).where(eq(scrapeJobs.id, "job-old-done"))).toHaveLength(
      0,
    );
    expect(
      await db.select().from(scrapeJobs).where(eq(scrapeJobs.id, "job-recent-done")),
    ).toHaveLength(1);
  });
});
