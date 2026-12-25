import type { ChecklistKind, UserSettings } from "@xivtodo/db";
import jobsLookup from "../../litestone/data/jobs.json" with { type: "json" };
import {
  DEFAULT_DAILY_CHECKLIST,
  DEFAULT_WEEKLY_CHECKLIST,
} from "../../web/shared/data/checklists";
import {
  asBool,
  asInt,
  asRecord,
  asString,
  parseResetMs,
  parseUnixSeconds,
  pickField,
  type MigratedCharacterRow,
  type MigratedChecklistItemRow,
  type MigratedCollectionRow,
  type MigratedUserCharacterRow,
  type MigrationReport,
  type MigrationUserBatch,
  type RawExportLine,
  type RawFirestoreRecord,
} from "./types";
import { uuidv5 } from "./uuidv5";

const ACHIEVEMENT_PLAYING_SINCE_ID = 789;
const MAX_CHECKLIST_LABEL_LEN = 120;
const MAX_ENCOUNTER_IDS = 1000;
const MAX_CHECKLIST_ITEMS_PER_CHAR = 100;

const DAILY_LEGACY_LOOKUP = new Map<string, string>();
for (const item of DEFAULT_DAILY_CHECKLIST) {
  DAILY_LEGACY_LOOKUP.set(item.legacyNameEn.trim().toLowerCase(), item.key);
  DAILY_LEGACY_LOOKUP.set(item.name.en.trim().toLowerCase(), item.key);
}

const WEEKLY_LEGACY_LOOKUP = new Map<string, string>();
for (const item of DEFAULT_WEEKLY_CHECKLIST) {
  WEEKLY_LEGACY_LOOKUP.set(item.legacyNameEn.trim().toLowerCase(), item.key);
  WEEKLY_LEGACY_LOOKUP.set(item.name.en.trim().toLowerCase(), item.key);
}

const JOB_NAME_TO_ID: Record<string, number> = jobsLookup;

function deterministicUserId(discordId: string): string {
  return uuidv5(`https://xivtodo.com/v1/discord/${discordId}`);
}

function deterministicClaimCode(discordId: string): string {
  // Deterministic fallback when a legacy v1 user has no CharacterClaimCode stored
  const id = uuidv5(`https://xivtodo.com/v1/claim/${discordId}`).replace(/-/g, "");
  return `xivtodo-${id.slice(0, 16)}`;
}

function deterministicChecklistItemId(
  userId: string,
  lodestoneId: number,
  kind: ChecklistKind,
  position: number,
  itemKey: string | null,
): string {
  const suffix = itemKey ? `key:${itemKey}` : `pos:${position}`;
  return uuidv5(`https://xivtodo.com/v1/checklist/${userId}/${lodestoneId}/${kind}/${suffix}`);
}

function clampOption<T extends number>(value: number, allowed: readonly T[], fallback: T): T {
  return (allowed as readonly number[]).includes(value) ? (value as T) : fallback;
}

function positiveIdOrNull(value: unknown): number | null {
  const n = asInt(value, 0);
  return n > 0 ? n : null;
}

function nonEmptyOrNull(value: unknown): string | null {
  const s = asString(value).trim();
  return s.length > 0 ? s : null;
}

function extractJobLevels(rawClassJobs: unknown): Record<string, number> {
  if (!Array.isArray(rawClassJobs)) return {};
  const levels: Record<string, number> = {};

  for (const item of rawClassJobs) {
    const rec = asRecord(item);
    if (!rec) continue;
    const level = asInt(pickField(rec, "Level", "level"), 0);
    if (level <= 0) continue;

    const unlocked = asRecord(pickField(rec, "UnlockedState", "unlockedState"));
    let jobId =
      positiveIdOrNull(pickField(unlocked, "ID", "id")) ??
      positiveIdOrNull(pickField(rec, "JobID", "jobID", "jobId")) ??
      positiveIdOrNull(pickField(rec, "ClassID", "classID", "classId"));

    if (!jobId) {
      const unlockedName = asString(pickField(unlocked, "Name", "name")).trim().toLowerCase();
      const rawName = asString(pickField(rec, "Name", "name")).trim().toLowerCase();
      const candidateName = unlockedName || rawName.split("/")[0]?.trim() || "";
      jobId = JOB_NAME_TO_ID[candidateName] ?? null;
    }

    if (jobId && jobId > 0) {
      const key = String(jobId);
      const prev = levels[key] ?? 0;
      if (level > prev) {
        levels[key] = level;
      }
    }
  }

  return levels;
}

function extractEntityIdList(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const ids: number[] = [];
  for (const item of raw) {
    if (typeof item === "number" && Number.isInteger(item) && item > 0) {
      ids.push(item);
      continue;
    }
    const rec = asRecord(item);
    if (!rec) continue;
    // Godestone embeds IDdEntity (either flattened `ID` or nested `IDdEntity.ID`)
    const nested = asRecord(pickField(rec, "IDdEntity", "iddEntity"));
    const id = positiveIdOrNull(pickField(rec, "ID", "id") ?? pickField(nested, "ID", "id"));
    if (id) ids.push(id);
  }
  return ids;
}

function extractAchievementsMap(raw: unknown): Map<number, number> {
  const map = new Map<number, number>();
  if (!Array.isArray(raw)) return map;

  for (const item of raw) {
    const rec = asRecord(item);
    if (!rec) continue;
    const nested = asRecord(pickField(rec, "IDdEntity", "iddEntity"));
    const id = positiveIdOrNull(pickField(rec, "ID", "id") ?? pickField(nested, "ID", "id"));
    if (!id) continue;

    const ts = parseUnixSeconds(pickField(rec, "Date", "date")) ?? 0;
    const prev = map.get(id);
    if (prev === undefined || (ts > 0 && (prev === 0 || ts < prev))) {
      map.set(id, ts);
    }
  }

  return map;
}

interface CharacterAggregate {
  profile: MigratedCharacterRow;
  refCount: number;
  mounts: Set<number>;
  minions: Set<number>;
  achievements: Map<number, number>;
  updatedAt: number;
}

export interface FirestoreMigrationOptions {
  snapshotSec?: number;
  /**
   * When false (default), migrates only user-owned data (users, oauth_accounts, user_characters +
   * encounter_ids, checklist_items) plus lightweight `characters` stubs (`last_scraped_at = NULL`)
   * so returning users auto-scrape fresh Lodestone data on first visit.
   * When true, also migrates full Lodestone profiles and unioned character_collections.
   */
  includeCollections?: boolean;
}

/**
 * Stateful streaming accumulator converting v1 Firestore user documents into
 * normalized v2 D1 records while deduplicating shared characters.
 */
export class FirestoreMigrationAccumulator {
  private readonly snapshotSec: number;
  private readonly snapshotMs: number;
  private readonly includeCollections: boolean;
  private readonly characters = new Map<number, CharacterAggregate>();
  private readonly seenDiscordIds = new Set<string>();

  private readonly report: MigrationReport;

  constructor(options: number | FirestoreMigrationOptions = {}) {
    const opts: FirestoreMigrationOptions =
      typeof options === "number" ? { snapshotSec: options } : options;
    this.snapshotSec = opts.snapshotSec ?? Math.floor(Date.now() / 1000);
    this.snapshotMs = this.snapshotSec * 1000;
    this.includeCollections = opts.includeCollections ?? false;

    this.report = {
      mode: this.includeCollections ? "full" : "user-data-only",
      totalDocsRead: 0,
      usersMigrated: 0,
      docsSkipped: 0,
      skipReasons: {},
      uniqueCharacters: 0,
      sharedCharactersMerged: 0,
      userCharacterLinks: 0,
      charactersSkippedIncomplete: 0,
      checklistItemsMigrated: 0,
      checklistDefaultsMapped: 0,
      checklistCustomPreserved: 0,
      totalMountIds: 0,
      totalMinionIds: 0,
      totalAchievementEntries: 0,
      estimatedCollectionJsonBytes: 0,
    };
  }

  private recordSkip(reason: string): null {
    this.report.docsSkipped += 1;
    this.report.skipReasons[reason] = (this.report.skipReasons[reason] ?? 0) + 1;
    return null;
  }

  /**
   * Processes a single v1 Firestore user document. Returns the per-user rows that can be
   * streamed directly to SQL chunk files, or `null` if the document is invalid/duplicate.
   */
  ingestDocument(line: RawExportLine): MigrationUserBatch | null {
    this.report.totalDocsRead += 1;

    const doc = asRecord(line.data) ?? asRecord(line);
    if (!doc) return this.recordSkip("not_an_object");

    const discordUser = asRecord(pickField(doc, "DiscordUser", "discordUser"));
    const discordId = asString(
      pickField(discordUser, "ID", "id") ?? (typeof line.id === "string" ? line.id : ""),
    ).trim();

    if (!discordId) {
      return this.recordSkip("missing_discord_id");
    }

    if (this.seenDiscordIds.has(discordId)) {
      return this.recordSkip("duplicate_discord_id");
    }
    this.seenDiscordIds.add(discordId);

    const username = asString(pickField(discordUser, "Username", "username")).trim() || `discord-${discordId}`;
    const rawSettings = asRecord(pickField(doc, "Settings", "settings"));

    const claimCodeRaw = asString(
      pickField(rawSettings, "CharacterClaimCode", "characterClaimCode"),
    ).trim();
    const claimCode = claimCodeRaw || deterministicClaimCode(discordId);

    const settings: UserSettings = {
      spoilersOption: clampOption(
        asInt(pickField(rawSettings, "SpoilersOption", "spoilersOption"), 0),
        [0, 1, 2] as const,
        0,
      ),
      patchNumsOption: clampOption(
        asInt(pickField(rawSettings, "PatchNumsOption", "patchNumsOption"), 0),
        [0, 1, 2] as const,
        0,
      ),
      themeOption: clampOption(
        asInt(pickField(rawSettings, "ThemeOption", "themeOption"), 0),
        [0, 1] as const,
        0,
      ),
      latestNewsSeen: Math.max(
        0,
        asInt(pickField(rawSettings, "LatestNewsSeen", "latestNewsSeen"), 0),
      ),
      latestCountdownSeen: Math.max(
        0,
        asInt(pickField(rawSettings, "LatestCountdownSeen", "latestCountdownSeen"), 0),
      ),
    };

    const userId = deterministicUserId(discordId);
    const rawCharacters = asRecord(pickField(doc, "Characters", "characters")) ?? {};

    // Deterministic ordering of tracked characters since Firestore maps are unordered
    const charEntries = Object.entries(rawCharacters)
      .map(([key, val]) => ({
        lodestoneId: Number.parseInt(key, 10),
        rawChar: asRecord(val),
      }))
      .filter((entry) => Number.isInteger(entry.lodestoneId) && entry.lodestoneId > 0 && entry.rawChar)
      .sort((a, b) => a.lodestoneId - b.lodestoneId);

    const userCharacters: MigratedUserCharacterRow[] = [];
    const checklistItems: MigratedChecklistItemRow[] = [];
    let earliestCharTime = this.snapshotSec;

    for (const { lodestoneId, rawChar } of charEntries) {
      if (!rawChar) continue;
      const lodestoneData = asRecord(pickField(rawChar, "LodestoneData", "lodestoneData"));
      const charData = asRecord(pickField(lodestoneData, "Character", "character"));
      const checklistData = asRecord(pickField(rawChar, "ChecklistData", "checklistData"));
      const rawEncounterIds = pickField(rawChar, "EncounterIDs", "encounterIDs", "encounterIds");

      const encounterSet = new Set<number>();
      if (Array.isArray(rawEncounterIds)) {
        for (const id of rawEncounterIds) {
          const parsed = asInt(id, -1);
          if (parsed >= 0 && encounterSet.size < MAX_ENCOUNTER_IDS) {
            encounterSet.add(parsed);
          }
        }
      }

      if (!lodestoneData || !charData) {
        if (this.includeCollections || (!checklistData && encounterSet.size === 0)) {
          this.report.charactersSkippedIncomplete += 1;
          continue;
        }
      }

      const updated =
        parseUnixSeconds(pickField(rawChar, "Updated", "updated")) ??
        parseUnixSeconds(pickField(charData, "ParseDate", "parseDate")) ??
        this.snapshotSec;

      if (updated < earliestCharTime) {
        earliestCharTime = updated;
      }

      if (this.includeCollections && lodestoneData && charData) {
        this.mergeCharacterFull(lodestoneId, updated, lodestoneData, charData);
      } else {
        this.mergeCharacterStub(lodestoneId, updated, charData);
      }

      const position = userCharacters.length;
      userCharacters.push({
        userId,
        lodestoneId,
        position,
        encounterIds: [...encounterSet].sort((a, b) => a - b),
        addedAt: updated,
      });
      this.report.userCharacterLinks += 1;

      if (checklistData) {
        const converted = this.convertChecklist(userId, lodestoneId, checklistData);
        checklistItems.push(...converted);
      }
    }

    this.report.usersMigrated += 1;

    return {
      user: {
        id: userId,
        displayName: username,
        claimCode,
        settings,
        createdAt: earliestCharTime,
        updatedAt: this.snapshotSec,
      },
      oauthAccount: {
        provider: "discord",
        providerUserId: discordId,
        userId,
        providerUsername: username,
        createdAt: earliestCharTime,
      },
      userCharacters,
      checklistItems,
    };
  }

  private mergeCharacterStub(
    lodestoneId: number,
    updatedAt: number,
    charData: RawFirestoreRecord | null,
  ): void {
    const candidate: MigratedCharacterRow = {
      lodestoneId,
      name: asString(pickField(charData, "Name", "name")).trim(),
      world: asString(pickField(charData, "World", "world")).trim(),
      dc: asString(pickField(charData, "DC", "dc")).trim(),
      avatar: asString(pickField(charData, "Avatar", "avatar")).trim(),
      portrait: "",
      bio: "",
      nameday: "",
      gender: 0,
      raceId: null,
      tribeId: null,
      guardianId: null,
      townId: null,
      freeCompanyId: null,
      freeCompanyName: null,
      grandCompanyId: null,
      grandCompanyRankId: null,
      jobLevels: {},
      profilePublic: true,
      achievementsPrivate: false,
      totalAchievements: 0,
      totalAchievementPoints: 0,
      playingSince: null,
      lastScrapedAt: null, // Forces fresh v2 auto-scrape on first visit
    };

    const existing = this.characters.get(lodestoneId);
    if (!existing) {
      this.characters.set(lodestoneId, {
        profile: candidate,
        refCount: 1,
        mounts: new Set(),
        minions: new Set(),
        achievements: new Map(),
        updatedAt,
      });
      return;
    }

    existing.refCount += 1;
    if (existing.refCount === 2) {
      this.report.sharedCharactersMerged += 1;
    }

    if (updatedAt >= existing.updatedAt && candidate.name) {
      existing.profile = {
        ...candidate,
        name: candidate.name || existing.profile.name,
        world: candidate.world || existing.profile.world,
        dc: candidate.dc || existing.profile.dc,
        avatar: candidate.avatar || existing.profile.avatar,
      };
      existing.updatedAt = updatedAt;
    }
  }

  private mergeCharacterFull(
    lodestoneId: number,
    updatedAt: number,
    lodestoneData: RawFirestoreRecord,
    charData: RawFirestoreRecord,
  ): void {
    const allAchInfo = asRecord(pickField(lodestoneData, "AllAchievementInfo", "allAchievementInfo"));
    const achievementsMap = extractAchievementsMap(pickField(lodestoneData, "Achievements", "achievements"));
    const mountsList = extractEntityIdList(pickField(lodestoneData, "Mounts", "mounts"));
    const minionsList = extractEntityIdList(pickField(lodestoneData, "Minions", "minions"));

    const race = asRecord(pickField(charData, "Race", "race"));
    const tribe = asRecord(pickField(charData, "Tribe", "tribe"));
    const guardian = asRecord(pickField(charData, "GuardianDeity", "guardianDeity"));
    const town = asRecord(pickField(charData, "Town", "town"));
    const gcInfo = asRecord(pickField(charData, "GrandCompanyInfo", "grandCompanyInfo"));
    const gcEntity = asRecord(pickField(gcInfo, "GrandCompany", "grandCompany"));

    const activeClassJob = asRecord(pickField(charData, "ActiveClassJob", "activeClassJob"));
    const profilePublic = activeClassJob !== null;
    const achievementsPrivate = asBool(pickField(allAchInfo, "Private", "private"), false);

    const playingSinceTs = achievementsMap.get(ACHIEVEMENT_PLAYING_SINCE_ID);
    const playingSince = playingSinceTs && playingSinceTs > 0 ? playingSinceTs : null;

    const candidate: MigratedCharacterRow = {
      lodestoneId,
      name: asString(pickField(charData, "Name", "name")).trim(),
      world: asString(pickField(charData, "World", "world")).trim(),
      dc: asString(pickField(charData, "DC", "dc")).trim(),
      avatar: asString(pickField(charData, "Avatar", "avatar")).trim(),
      portrait: asString(pickField(charData, "Portrait", "portrait")).trim(),
      bio: asString(pickField(charData, "Bio", "bio")),
      nameday: asString(pickField(charData, "Nameday", "nameday")).trim(),
      gender: asInt(pickField(charData, "Gender", "gender"), 0),
      raceId: positiveIdOrNull(pickField(race, "ID", "id")),
      tribeId: positiveIdOrNull(pickField(tribe, "ID", "id")),
      guardianId: positiveIdOrNull(pickField(guardian, "ID", "id")),
      townId: positiveIdOrNull(pickField(town, "ID", "id")),
      freeCompanyId: nonEmptyOrNull(pickField(charData, "FreeCompanyID", "freeCompanyID", "freeCompanyId")),
      freeCompanyName: nonEmptyOrNull(
        pickField(charData, "FreeCompanyName", "freeCompanyName"),
      ),
      grandCompanyId: positiveIdOrNull(pickField(gcEntity, "ID", "id")),
      grandCompanyRankId: positiveIdOrNull(pickField(gcInfo, "RankID", "rankID", "rankId")),
      jobLevels: extractJobLevels(pickField(charData, "ClassJobs", "classJobs")),
      profilePublic,
      achievementsPrivate,
      totalAchievements: Math.max(
        asInt(pickField(allAchInfo, "TotalAchievements", "totalAchievements"), 0),
        achievementsMap.size,
      ),
      totalAchievementPoints: Math.max(
        0,
        asInt(pickField(allAchInfo, "TotalAchievementPoints", "totalAchievementPoints"), 0),
      ),
      playingSince,
      lastScrapedAt: updatedAt,
    };

    const existing = this.characters.get(lodestoneId);
    if (!existing) {
      this.characters.set(lodestoneId, {
        profile: candidate,
        refCount: 1,
        mounts: new Set(mountsList),
        minions: new Set(minionsList),
        achievements: achievementsMap,
        updatedAt,
      });
      return;
    }

    existing.refCount += 1;
    if (existing.refCount === 2) {
      this.report.sharedCharactersMerged += 1;
    }

    // Monotonic union of collections across all users tracking this character
    for (const id of mountsList) existing.mounts.add(id);
    for (const id of minionsList) existing.minions.add(id);
    for (const [achId, ts] of achievementsMap.entries()) {
      const prev = existing.achievements.get(achId);
      if (prev === undefined || (ts > 0 && (prev === 0 || ts < prev))) {
        existing.achievements.set(achId, ts);
      }
    }

    const earliestPlayingSince = existing.achievements.get(ACHIEVEMENT_PLAYING_SINCE_ID);
    const resolvedPlayingSince =
      earliestPlayingSince && earliestPlayingSince > 0
        ? earliestPlayingSince
        : (existing.profile.playingSince ?? candidate.playingSince);

    // Prefer scalar profile fields from the freshest scrape; keep earliest playingSince & max totals
    if (updatedAt >= existing.updatedAt) {
      const mergedTotalAch = Math.max(
        candidate.totalAchievements,
        existing.profile.totalAchievements,
        existing.achievements.size,
      );
      const mergedTotalPts = Math.max(
        candidate.totalAchievementPoints,
        existing.profile.totalAchievementPoints,
      );
      const mergedJobs =
        Object.keys(candidate.jobLevels).length > 0
          ? candidate.jobLevels
          : existing.profile.jobLevels;

      existing.profile = {
        ...candidate,
        jobLevels: mergedJobs,
        playingSince: resolvedPlayingSince,
        totalAchievements: mergedTotalAch,
        totalAchievementPoints: mergedTotalPts,
        // If we accumulated achievements from another user, reflect that
        achievementsPrivate: existing.achievements.size > 0 ? false : candidate.achievementsPrivate,
      };
      existing.updatedAt = updatedAt;
    } else {
      existing.profile.totalAchievements = Math.max(
        existing.profile.totalAchievements,
        candidate.totalAchievements,
        existing.achievements.size,
      );
      existing.profile.totalAchievementPoints = Math.max(
        existing.profile.totalAchievementPoints,
        candidate.totalAchievementPoints,
      );
      existing.profile.playingSince = resolvedPlayingSince;
      if (existing.achievements.size > 0) {
        existing.profile.achievementsPrivate = false;
      }
    }
  }

  private convertChecklist(
    userId: string,
    lodestoneId: number,
    checklistData: RawFirestoreRecord,
  ): MigratedChecklistItemRow[] {
    const nextDailyResetMs = parseResetMs(pickField(checklistData, "NextDailyReset", "nextDailyReset"));
    const nextWeeklyResetMs = parseResetMs(
      pickField(checklistData, "NextWeeklyReset", "nextWeeklyReset"),
    );

    const dailyStillActive = nextDailyResetMs > this.snapshotMs;
    const weeklyStillActive = nextWeeklyResetMs > this.snapshotMs;

    const lists: Array<{
      kind: ChecklistKind;
      raw: unknown;
      lookup: Map<string, string> | null;
      resetStillActive: boolean;
    }> = [
      {
        kind: "daily",
        raw: pickField(checklistData, "DailyChecklist", "dailyChecklist"),
        lookup: DAILY_LEGACY_LOOKUP,
        resetStillActive: dailyStillActive,
      },
      {
        kind: "weekly",
        raw: pickField(checklistData, "WeeklyChecklist", "weeklyChecklist"),
        lookup: WEEKLY_LEGACY_LOOKUP,
        resetStillActive: weeklyStillActive,
      },
      {
        kind: "adhoc",
        raw: pickField(checklistData, "AdhocChecklist", "adhocChecklist"),
        lookup: null,
        resetStillActive: true,
      },
    ];

    const out: MigratedChecklistItemRow[] = [];
    const seenKeys = new Set<string>();

    for (const { kind, raw, lookup, resetStillActive } of lists) {
      if (!Array.isArray(raw)) continue;
      let position = 0;

      for (const entry of raw) {
        if (out.length >= MAX_CHECKLIST_ITEMS_PER_CHAR) break;
        const rec = asRecord(entry);
        if (!rec) continue;

        const name = asString(pickField(rec, "Name", "name")).trim();
        if (!name) continue;

        const isCustomFlag = asBool(pickField(rec, "Custom", "custom"), kind === "adhoc");
        const checked = asBool(pickField(rec, "Checked", "checked"), false);
        const hidden = asBool(pickField(rec, "Hidden", "hidden"), false);

        let itemKey: string | null = null;
        let customLabel: string | null = null;

        if (!isCustomFlag && lookup) {
          const matchedKey = lookup.get(name.toLowerCase());
          if (matchedKey && !seenKeys.has(`${kind}:${matchedKey}`)) {
            itemKey = matchedKey;
            seenKeys.add(`${kind}:${matchedKey}`);
            this.report.checklistDefaultsMapped += 1;
          } else {
            customLabel = name.slice(0, MAX_CHECKLIST_LABEL_LEN);
            this.report.checklistCustomPreserved += 1;
          }
        } else {
          customLabel = name.slice(0, MAX_CHECKLIST_LABEL_LEN);
          this.report.checklistCustomPreserved += 1;
        }

        const lastCompletedAt = checked && resetStillActive ? this.snapshotSec : null;
        const id = deterministicChecklistItemId(userId, lodestoneId, kind, position, itemKey);

        out.push({
          id,
          userId,
          lodestoneId,
          kind,
          itemKey,
          customLabel,
          position,
          hidden,
          lastCompletedAt,
        });
        position += 1;
        this.report.checklistItemsMigrated += 1;
      }
    }

    return out;
  }

  /**
   * Emits all deduplicated shared characters and their merged collections, sorted by lodestoneId,
   * along with the finalized migration report.
   */
  finalize(): {
    characters: MigratedCharacterRow[];
    collections: MigratedCollectionRow[];
    report: MigrationReport;
  } {
    const characters: MigratedCharacterRow[] = [];
    const collections: MigratedCollectionRow[] = [];

    const sortedIds = [...this.characters.keys()].sort((a, b) => a - b);
    this.report.uniqueCharacters = sortedIds.length;

    for (const lodestoneId of sortedIds) {
      const agg = this.characters.get(lodestoneId)!;
      characters.push(agg.profile);

      if (!this.includeCollections) {
        continue;
      }

      const mounts = [...agg.mounts].sort((a, b) => a - b);
      const minions = [...agg.minions].sort((a, b) => a - b);
      const achievementsObj: Record<string, number> = {};
      const sortedAchIds = [...agg.achievements.keys()].sort((a, b) => a - b);
      for (const achId of sortedAchIds) {
        achievementsObj[String(achId)] = agg.achievements.get(achId)!;
      }

      this.report.totalMountIds += mounts.length;
      this.report.totalMinionIds += minions.length;
      this.report.totalAchievementEntries += sortedAchIds.length;

      this.report.estimatedCollectionJsonBytes +=
        JSON.stringify(mounts).length +
        JSON.stringify(minions).length +
        JSON.stringify(achievementsObj).length;

      collections.push(
        { lodestoneId, kind: "mounts", data: mounts, updatedAt: agg.updatedAt },
        { lodestoneId, kind: "minions", data: minions, updatedAt: agg.updatedAt },
        { lodestoneId, kind: "achievements", data: achievementsObj, updatedAt: agg.updatedAt },
      );
    }

    return {
      characters,
      collections,
      report: { ...this.report, skipReasons: { ...this.report.skipReasons } },
    };
  }
}
