import { applyD1Migrations, env } from "cloudflare:test";
import { and, desc, eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import {
  characterCollections,
  characters,
  checklistItems,
  createDb,
  DEFAULT_USER_SETTINGS,
  oauthAccounts,
  scrapeJobs,
  sessions,
  userCharacters,
  users,
} from "../src/index.js";

interface QueryPlanRow {
  id: number;
  parent: number;
  notused: number;
  detail: string;
}

async function explainQuery(sql: string, params: unknown[] = []): Promise<string[]> {
  const stmt = env.DB.prepare(`EXPLAIN QUERY PLAN ${sql}`).bind(...params);
  const { results } = await stmt.all<QueryPlanRow>();
  return results.map((row) => row.detail);
}

describe("@xivtodo/db D1 schema and query plans", () => {
  beforeAll(async () => {
    await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
  });

  it("supports full relational CRUD and cascade deletes across all 8 tables", async () => {
    const db = createDb(env.DB);
    const now = Math.floor(Date.now() / 1000);
    const userId = "00000000-0000-4000-8000-000000000001";
    const lodestoneId = 39761778;

    await db.insert(users).values({
      id: userId,
      displayName: "Warrior of Light",
      claimCode: "xivtodo-testclaim",
      settings: { ...DEFAULT_USER_SETTINGS, themeOption: 2 },
      createdAt: now,
      updatedAt: now,
    });

    await db.insert(oauthAccounts).values({
      provider: "discord",
      providerUserId: "123456789012345678",
      userId,
      providerUsername: "wol",
      createdAt: now,
    });

    await db.insert(sessions).values({
      idHash: "a".repeat(64),
      userId,
      deviceLabel: "Chrome on macOS",
      lastUsedAt: now,
      expiresAt: now + 90 * 86400,
      createdAt: now,
    });

    await db.insert(characters).values({
      lodestoneId,
      name: "Test Character",
      world: "Gilgamesh",
      dc: "Aether",
      jobLevels: { "19": 100 },
      exploratoryLevels: { eureka: 60, bozja: 25, occultCrescent: 40 },
      verifiedOwnerUserId: userId,
      isPublic: true,
      lastScrapedAt: now,
    });

    await db.insert(characterCollections).values([
      { lodestoneId, kind: "mounts", data: [1, 2, 3], updatedAt: now },
      { lodestoneId, kind: "achievements", data: { "789": 1600000000 }, updatedAt: now },
    ]);

    await db.insert(userCharacters).values({
      userId,
      lodestoneId,
      position: 0,
      encounterIds: [1001, 1002],
      addedAt: now,
    });

    await db.insert(checklistItems).values({
      id: "00000000-0000-4000-8000-000000000010",
      userId,
      lodestoneId,
      kind: "daily",
      itemKey: "roulette_expert",
      customLabel: null,
      position: 0,
      hidden: false,
      lastCompletedAt: now,
    });

    await db.insert(scrapeJobs).values({
      id: "00000000-0000-4000-8000-000000000020",
      lodestoneId,
      requestedByUserId: userId,
      workflowInstanceId: "wf-1",
      mode: "full",
      status: "queued",
      createdAt: now,
      updatedAt: now,
    });

    // Verify reads
    const foundUser = await db.select().from(users).where(eq(users.id, userId));
    expect(foundUser).toHaveLength(1);
    expect(foundUser[0]?.settings.spoilersOption).toBe(0);
    expect(foundUser[0]?.settings.themeOption).toBe(2);

    const foundChar = await db.select().from(characters).where(eq(characters.lodestoneId, lodestoneId));
    expect(foundChar[0]?.exploratoryLevels).toEqual({
      eureka: 60,
      bozja: 25,
      occultCrescent: 40,
    });

    const foundChecklist = await db
      .select()
      .from(checklistItems)
      .where(and(eq(checklistItems.userId, userId), eq(checklistItems.lodestoneId, lodestoneId)));
    expect(foundChecklist).toHaveLength(1);

    // Deleting user_characters cascades checklist_items while preserving shared characters row
    await db
      .delete(userCharacters)
      .where(and(eq(userCharacters.userId, userId), eq(userCharacters.lodestoneId, lodestoneId)));

    const checklistAfterRemove = await db
      .select()
      .from(checklistItems)
      .where(eq(checklistItems.userId, userId));
    expect(checklistAfterRemove).toHaveLength(0);

    const charStillPresent = await db
      .select()
      .from(characters)
      .where(eq(characters.lodestoneId, lodestoneId));
    expect(charStillPresent).toHaveLength(1);

    // Deleting user cascades sessions & oauth_accounts and sets verifiedOwnerUserId = null
    await db.delete(users).where(eq(users.id, userId));

    expect(await db.select().from(sessions).where(eq(sessions.userId, userId))).toHaveLength(0);
    expect(await db.select().from(oauthAccounts).where(eq(oauthAccounts.userId, userId))).toHaveLength(0);

    const charAfterUserDelete = await db
      .select()
      .from(characters)
      .where(eq(characters.lodestoneId, lodestoneId));
    expect(charAfterUserDelete[0]?.verifiedOwnerUserId).toBeNull();

    const latestJob = await db
      .select()
      .from(scrapeJobs)
      .where(eq(scrapeJobs.lodestoneId, lodestoneId))
      .orderBy(desc(scrapeJobs.createdAt));
    expect(latestJob[0]?.requestedByUserId).toBeNull();
  });

  it("uses indexes (no full table scans) on all hot query paths", async () => {
    const hotQueries: Array<{ name: string; sql: string; params: unknown[] }> = [
      {
        name: "session lookup by id_hash",
        sql: "SELECT * FROM sessions WHERE id_hash = ?",
        params: ["abc"],
      },
      {
        name: "user sessions list",
        sql: "SELECT * FROM sessions WHERE user_id = ?",
        params: ["u1"],
      },
      {
        name: "oauth lookup by provider + provider_user_id",
        sql: "SELECT * FROM oauth_accounts WHERE provider = ? AND provider_user_id = ?",
        params: ["discord", "123"],
      },
      {
        name: "oauth accounts by user_id",
        sql: "SELECT * FROM oauth_accounts WHERE user_id = ?",
        params: ["u1"],
      },
      {
        name: "user tracked characters ordered by position",
        sql: "SELECT * FROM user_characters WHERE user_id = ? ORDER BY position ASC",
        params: ["u1"],
      },
      {
        name: "character collections by lodestone_id",
        sql: "SELECT * FROM character_collections WHERE lodestone_id = ?",
        params: [39761778],
      },
      {
        name: "checklist items for user + character + kind",
        sql: "SELECT * FROM checklist_items WHERE user_id = ? AND lodestone_id = ? AND kind = ? ORDER BY position ASC",
        params: ["u1", 39761778, "daily"],
      },
      {
        name: "active scrape job deduplication check",
        sql: "SELECT * FROM scrape_jobs WHERE lodestone_id = ? AND status = ?",
        params: [39761778, "running"],
      },
      {
        name: "public character lookup by lodestone_id",
        sql: "SELECT * FROM characters WHERE lodestone_id = ? AND is_public = 1 AND is_invalid = 0",
        params: [39761778],
      },
    ];

    for (const q of hotQueries) {
      const plan = await explainQuery(q.sql, q.params);
      const joined = plan.join(" | ");
      expect(joined, `Expected index usage for "${q.name}", got: ${joined}`).not.toMatch(/\bSCAN\b/);
    }
  });
});
