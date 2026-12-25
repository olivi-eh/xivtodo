import { applyD1Migrations, env } from "cloudflare:test";
import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import {
  formatCharacterTuple,
  formatChecklistItemTuple,
  formatCollectionTuple,
  formatOAuthAccountTuple,
  formatUserCharacterTuple,
  formatUserTuple,
  MAX_STATEMENT_BYTES,
  SQL_HEADERS,
  SqlStatementBatcher,
  utf8ByteLength,
} from "../../../scripts/migrate-firestore/sql-writer";
import { FirestoreMigrationAccumulator } from "../../../scripts/migrate-firestore/transform";
import type { RawExportLine } from "../../../scripts/migrate-firestore/types";
import {
  characterCollections,
  characters,
  checklistItems,
  createDb,
  oauthAccounts,
  userCharacters,
  users,
} from "../src/index.js";

function buildSyntheticFixtures(snapshotMs: number): RawExportLine[] {
  const sharedCharOlder = {
    Updated: 1_750_000_000,
    EncounterIDs: [0, 12, 42, 12],
    LodestoneData: {
      Character: {
        ID: 39761778,
        Name: "Shared Warrior Old",
        World: "Gilgamesh",
        DC: "Aether",
        Avatar: "https://img2.finalfantasyxiv.com/old-avatar.jpg",
        Portrait: "https://img2.finalfantasyxiv.com/old-portrait.jpg",
        Bio: "Old bio",
        Nameday: "1st Sun of the 1st Astral Moon",
        Gender: 1,
        Race: { ID: 4, Name: "Miqo'te" },
        Tribe: { ID: 7, Name: "Seeker of the Sun" },
        GuardianDeity: { ID: 3, Name: "Thaliak" },
        Town: { ID: 1, Name: "Limsa Lominsa" },
        FreeCompanyID: "fc-old",
        FreeCompanyName: "Old FC",
        GrandCompanyInfo: { GrandCompany: { ID: 2, Name: "Twin Adder" }, RankID: 9 },
        ActiveClassJob: { JobID: 19, Level: 90 },
        ClassJobs: [
          { ClassID: 1, JobID: 19, Level: 90, UnlockedState: { ID: 19, Name: "Paladin" } },
          { ClassID: 26, JobID: 27, Level: 80, UnlockedState: { ID: 27, Name: "Summoner" } },
        ],
      },
      AllAchievementInfo: { Private: false, TotalAchievements: 2, TotalAchievementPoints: 20 },
      Achievements: [
        { ID: 789, Date: "2020-05-01T12:00:00Z" },
        { ID: 1001, Date: "2021-01-01T00:00:00Z" },
      ],
      Mounts: [{ ID: 1 }, { ID: 5 }],
      Minions: [{ ID: 10 }],
    },
    ChecklistData: {
      NextDailyReset: snapshotMs + 3600_000, // active window -> checked stays completed
      NextWeeklyReset: snapshotMs - 3600_000, // expired window -> checked clears to null
      DailyChecklist: [
        { Name: "Tribal quests", Custom: false, Checked: true, Hidden: false },
        { Name: "Duty roulettes", Custom: false, Checked: false, Hidden: true },
        { Name: "My custom daily", Custom: true, Checked: true, Hidden: false },
      ],
      WeeklyChecklist: [
        { Name: "Custom delivery", Custom: false, Checked: true, Hidden: false },
        { Name: "Unrecognized Legacy Task", Custom: false, Checked: false, Hidden: false },
      ],
      AdhocChecklist: [
        { Name: "Farm relic step", Custom: true, Checked: true, Hidden: false },
        { Name: "Craft raid food", Custom: true, Checked: false, Hidden: false },
      ],
    },
  };

  const sharedCharNewer = {
    Updated: 1_760_000_000,
    EncounterIDs: [99],
    LodestoneData: {
      Character: {
        ID: 39761778,
        Name: "Shared Warrior Fresh",
        World: "Cactuar",
        DC: "Aether",
        Avatar: "https://img2.finalfantasyxiv.com/new-avatar.jpg",
        Portrait: "https://img2.finalfantasyxiv.com/new-portrait.jpg",
        Bio: "Fresh bio with 'single quotes'",
        Nameday: "1st Sun of the 1st Astral Moon",
        Gender: 1,
        Race: { ID: 4 },
        Tribe: { ID: 7 },
        GuardianDeity: { ID: 3 },
        Town: { ID: 1 },
        FreeCompanyID: "fc-new",
        FreeCompanyName: "Fresh FC",
        GrandCompanyInfo: { GrandCompany: { ID: 2 }, RankID: 11 },
        ActiveClassJob: { JobID: 19, Level: 100 },
        ClassJobs: [
          { ClassID: 1, JobID: 19, Level: 100, UnlockedState: { ID: 19, Name: "Paladin" } },
          { ClassID: 26, JobID: 28, Level: 100, UnlockedState: { ID: 28, Name: "Scholar" } },
        ],
      },
      AllAchievementInfo: { Private: false, TotalAchievements: 2, TotalAchievementPoints: 30 },
      Achievements: [
        { ID: 789, Date: "2020-05-02T12:00:00Z" }, // later duplicate -> earliest kept
        { ID: 2002, Date: "2025-02-02T00:00:00Z" },
      ],
      Mounts: [{ ID: 5 }, { ID: 99 }],
      Minions: [{ ID: 20 }],
    },
  };

  return [
    {
      id: "111111111111111111",
      data: {
        DiscordUser: { ID: "111111111111111111", Username: "alice" },
        Settings: {
          AuthorizationCode: "legacy-secret-dropped",
          CharacterClaimCode: "v1-claim-alice",
          SpoilersOption: 1,
          PatchNumsOption: 2,
          ThemeOption: 1,
          LatestNewsSeen: 12,
          LatestCountdownSeen: 4,
        },
        Characters: {
          "39761778": sharedCharOlder,
          "55555555": { Updated: 1_750_000_000, LodestoneData: null }, // incomplete -> skipped
        },
      },
    },
    {
      id: "222222222222222222",
      data: {
        DiscordUser: { ID: "222222222222222222", Username: "bob" },
        Settings: {
          SpoilersOption: 99, // clamped to 0
        },
        Characters: {
          "39761778": sharedCharNewer,
        },
      },
    },
    {
      id: "broken-doc-no-id",
      data: { DiscordUser: {} }, // missing ID -> falls back to line.id; test real missing ID next
    },
    {
      data: { DiscordUser: {} }, // skipped: missing_discord_id
    },
  ];
}

describe("Firestore -> D1 migration pipeline", () => {
  beforeAll(async () => {
    await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
  });

  it("migrates user-data-only by default with lightweight character stubs that never overwrite fresh v2 scrapes", async () => {
    const snapshotSec = 1_770_000_000;
    const fixtures = buildSyntheticFixtures(snapshotSec * 1000);
    const acc = new FirestoreMigrationAccumulator({ snapshotSec });

    const statements: string[] = [];
    const usersBatcher = new SqlStatementBatcher(SQL_HEADERS.users.prefix, SQL_HEADERS.users.suffix, (s) =>
      statements.push(s),
    );
    const oauthBatcher = new SqlStatementBatcher(
      SQL_HEADERS.oauthAccounts.prefix,
      SQL_HEADERS.oauthAccounts.suffix,
      (s) => statements.push(s),
    );
    const charsBatcher = new SqlStatementBatcher(
      SQL_HEADERS.characterStubs.prefix,
      SQL_HEADERS.characterStubs.suffix,
      (s) => statements.push(s),
    );
    const userCharsBatcher = new SqlStatementBatcher(
      SQL_HEADERS.userCharacters.prefix,
      SQL_HEADERS.userCharacters.suffix,
      (s) => statements.push(s),
    );
    const checklistBatcher = new SqlStatementBatcher(
      SQL_HEADERS.checklistItems.prefix,
      SQL_HEADERS.checklistItems.suffix,
      (s) => statements.push(s),
    );

    for (const doc of fixtures) {
      const batch = acc.ingestDocument(doc);
      if (!batch) continue;
      usersBatcher.push(formatUserTuple(batch.user));
      oauthBatcher.push(formatOAuthAccountTuple(batch.oauthAccount));
      for (const uc of batch.userCharacters) userCharsBatcher.push(formatUserCharacterTuple(uc));
      for (const item of batch.checklistItems) checklistBatcher.push(formatChecklistItemTuple(item));
    }

    const { characters: stubs, collections, report } = acc.finalize();
    expect(report.mode).toBe("user-data-only");
    expect(collections).toHaveLength(0);
    expect(stubs).toHaveLength(1);
    expect(stubs[0]?.lastScrapedAt).toBeNull();
    expect(stubs[0]?.name).toBe("Shared Warrior Fresh");
    expect(stubs[0]?.jobLevels).toEqual({});

    usersBatcher.flush();
    oauthBatcher.flush();
    for (const stub of stubs) charsBatcher.push(formatCharacterTuple(stub));
    charsBatcher.flush();
    userCharsBatcher.flush();
    checklistBatcher.flush();

    for (const sql of statements) {
      await env.DB.prepare(sql).run();
    }

    const db = createDb(env.DB);
    // Simulate a fresh v2 scrape happening on character 39761778
    await db
      .update(characters)
      .set({ lastScrapedAt: snapshotSec + 500, jobLevels: { "19": 100 }, isPublic: true })
      .where(eq(characters.lodestoneId, 39761778));

    // Re-running stub migration must NOT overwrite fresh v2 character data
    for (const sql of statements) {
      await env.DB.prepare(sql).run();
    }

    const [charAfter] = await db
      .select()
      .from(characters)
      .where(eq(characters.lodestoneId, 39761778));
    expect(charAfter?.lastScrapedAt).toBe(snapshotSec + 500);
    expect(charAfter?.jobLevels).toEqual({ "19": 100 });
    expect(charAfter?.isPublic).toBe(true);
    expect(await db.select().from(characterCollections)).toHaveLength(0);
  });

  it("transforms v1 PascalCase docs with --include-collections, deduplicates shared characters, stays under 80 KB/statement, and executes idempotently twice in D1", async () => {
    const snapshotSec = 1_770_000_000;
    const fixtures = buildSyntheticFixtures(snapshotSec * 1000);

    const runMigrationAndCollectSql = () => {
      const acc = new FirestoreMigrationAccumulator({ snapshotSec, includeCollections: true });
      const stages: Record<string, string[]> = {
        users: [],
        oauth: [],
        characters: [],
        collections: [],
        userChars: [],
        checklist: [],
      };

      const usersBatcher = new SqlStatementBatcher(SQL_HEADERS.users.prefix, SQL_HEADERS.users.suffix, (s) =>
        stages.users!.push(s),
      );
      const oauthBatcher = new SqlStatementBatcher(
        SQL_HEADERS.oauthAccounts.prefix,
        SQL_HEADERS.oauthAccounts.suffix,
        (s) => stages.oauth!.push(s),
      );
      const charsBatcher = new SqlStatementBatcher(
        SQL_HEADERS.characters.prefix,
        SQL_HEADERS.characters.suffix,
        (s) => stages.characters!.push(s),
      );
      const colsBatcher = new SqlStatementBatcher(
        SQL_HEADERS.characterCollections.prefix,
        SQL_HEADERS.characterCollections.suffix,
        (s) => stages.collections!.push(s),
      );
      const userCharsBatcher = new SqlStatementBatcher(
        SQL_HEADERS.userCharacters.prefix,
        SQL_HEADERS.userCharacters.suffix,
        (s) => stages.userChars!.push(s),
      );
      const checklistBatcher = new SqlStatementBatcher(
        SQL_HEADERS.checklistItems.prefix,
        SQL_HEADERS.checklistItems.suffix,
        (s) => stages.checklist!.push(s),
      );

      for (const doc of fixtures) {
        const batch = acc.ingestDocument(doc);
        if (!batch) continue;
        usersBatcher.push(formatUserTuple(batch.user));
        oauthBatcher.push(formatOAuthAccountTuple(batch.oauthAccount));
        for (const uc of batch.userCharacters) userCharsBatcher.push(formatUserCharacterTuple(uc));
        for (const item of batch.checklistItems) checklistBatcher.push(formatChecklistItemTuple(item));
      }

      usersBatcher.flush();
      oauthBatcher.flush();
      userCharsBatcher.flush();
      checklistBatcher.flush();

      const { characters: mergedChars, collections: mergedCols, report } = acc.finalize();
      for (const ch of mergedChars) charsBatcher.push(formatCharacterTuple(ch));
      for (const col of mergedCols) colsBatcher.push(formatCollectionTuple(col));
      charsBatcher.flush();
      colsBatcher.flush();

      const orderedStatements = [
        ...stages.users!,
        ...stages.oauth!,
        ...stages.characters!,
        ...stages.collections!,
        ...stages.userChars!,
        ...stages.checklist!,
      ];

      for (const sql of orderedStatements) {
        expect(utf8ByteLength(sql)).toBeLessThanOrEqual(MAX_STATEMENT_BYTES);
      }

      return { orderedStatements, report };
    };

    const { orderedStatements, report } = runMigrationAndCollectSql();

    expect(report.usersMigrated).toBe(3);
    expect(report.docsSkipped).toBe(1);
    expect(report.uniqueCharacters).toBe(1);
    expect(report.sharedCharactersMerged).toBe(1);
    expect(report.charactersSkippedIncomplete).toBe(1);
    expect(report.checklistDefaultsMapped).toBe(3);
    expect(report.checklistCustomPreserved).toBe(4);

    // Execute every generated SQL statement against real D1 migrations
    for (const sql of orderedStatements) {
      await env.DB.prepare(sql).run();
    }

    const db = createDb(env.DB);

    // Simulate a user opting into public profile after first import; second run must preserve it
    await db
      .update(characters)
      .set({ isPublic: true })
      .where(eq(characters.lodestoneId, 39761778));

    // Re-run all SQL statements a second time -> must be 100% idempotent
    for (const sql of orderedStatements) {
      await env.DB.prepare(sql).run();
    }

    const allUsers = await db.select().from(users);
    const allOauth = await db.select().from(oauthAccounts);
    const allChars = await db.select().from(characters);
    const allLinks = await db.select().from(userCharacters);
    const allChecklist = await db.select().from(checklistItems);

    expect(allUsers).toHaveLength(3);
    expect(allOauth).toHaveLength(3);
    expect(allChars).toHaveLength(1);
    expect(allLinks).toHaveLength(2);
    expect(allChecklist).toHaveLength(7);

    // Verify Alice's settings & preserved claim code
    const aliceOauth = allOauth.find((o) => o.providerUserId === "111111111111111111")!;
    const alice = allUsers.find((u) => u.id === aliceOauth.userId)!;
    expect(alice.claimCode).toBe("v1-claim-alice");
    expect(alice.settings).toEqual({
      spoilersOption: 1,
      patchNumsOption: 2,
      themeOption: 1,
      latestNewsSeen: 12,
      latestCountdownSeen: 4,
    });

    // Verify merged shared character took freshest scalar profile + preserved isPublic + unioned collections
    const char = allChars[0]!;
    expect(char.name).toBe("Shared Warrior Fresh");
    expect(char.world).toBe("Cactuar");
    expect(char.bio).toBe("Fresh bio with 'single quotes'");
    expect(char.grandCompanyRankId).toBe(11);
    expect(char.jobLevels).toEqual({ "19": 100, "28": 100 });
    expect(char.isPublic).toBe(true);
    expect(char.playingSince).toBe(Math.floor(Date.parse("2020-05-01T12:00:00Z") / 1000));

    const cols = await db
      .select()
      .from(characterCollections)
      .where(eq(characterCollections.lodestoneId, 39761778));
    const mounts = cols.find((c) => c.kind === "mounts")?.data;
    const minions = cols.find((c) => c.kind === "minions")?.data;
    const achievements = cols.find((c) => c.kind === "achievements")?.data as Record<string, number>;

    expect(mounts).toEqual([1, 5, 99]);
    expect(minions).toEqual([10, 20]);
    expect(Object.keys(achievements).sort()).toEqual(["1001", "2002", "789"]);
    expect(achievements["789"]).toBe(Math.floor(Date.parse("2020-05-01T12:00:00Z") / 1000));

    // Verify Alice's encounter overrides deduplicated and sorted (preserving UUID 0)
    const aliceLink = allLinks.find((l) => l.userId === alice.id)!;
    expect(aliceLink.encounterIds).toEqual([0, 12, 42]);

    // Verify checklist mapping, reset conversion, hidden flag, and position order
    const dailies = allChecklist
      .filter((c) => c.kind === "daily")
      .sort((a, b) => a.position - b.position);
    expect(dailies.map((d) => [d.itemKey, d.customLabel, d.hidden, d.lastCompletedAt])).toEqual([
      ["daily-tribal-quests", null, false, snapshotSec], // active reset window
      ["daily-duty-roulettes", null, true, null],
      [null, "My custom daily", false, snapshotSec],
    ]);

    const weeklies = allChecklist
      .filter((c) => c.kind === "weekly")
      .sort((a, b) => a.position - b.position);
    expect(weeklies.map((w) => [w.itemKey, w.customLabel, w.lastCompletedAt])).toEqual([
      ["weekly-custom-delivery", null, null], // expired weekly reset -> cleared
      [null, "Unrecognized Legacy Task", null], // preserved as custom
    ]);

    const adhocs = allChecklist
      .filter((c) => c.kind === "adhoc")
      .sort((a, b) => a.position - b.position);
    expect(adhocs.map((a) => [a.customLabel, a.lastCompletedAt])).toEqual([
      ["Farm relic step", snapshotSec],
      ["Craft raid food", null],
    ]);
  });

  it("splits large batches so every SQL statement stays under the configured byte cap", () => {
    const emitted: string[] = [];
    const batcher = new SqlStatementBatcher(
      SQL_HEADERS.users.prefix,
      SQL_HEADERS.users.suffix,
      (sql) => emitted.push(sql),
      { maxStatementBytes: 1024 },
    );

    for (let i = 0; i < 40; i += 1) {
      batcher.push(
        formatUserTuple({
          id: `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
          displayName: `Adventurer ${i}`,
          claimCode: `xivtodo-claim-${i}`,
          settings: {
            spoilersOption: 0,
            patchNumsOption: 0,
            themeOption: 0,
            latestNewsSeen: 0,
            latestCountdownSeen: 0,
          },
          createdAt: 1_750_000_000,
          updatedAt: 1_750_000_000,
        }),
      );
    }
    batcher.flush();

    expect(emitted.length).toBeGreaterThan(3);
    for (const sql of emitted) {
      expect(utf8ByteLength(sql)).toBeLessThanOrEqual(1024);
    }
  });
});
