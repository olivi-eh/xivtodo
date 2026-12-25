import type { ChecklistKind, UserSettings } from "@xivtodo/db";

/**
 * Lenient representation of a raw v1 Firestore `users/{discordId}` document.
 * Go's Firestore client serialized struct fields in PascalCase (`DiscordUser`, `Characters`,
 * `Settings`, `ChecklistData`, etc.), while JSON exports may use camelCase.
 */
export type RawFirestoreRecord = Record<string, unknown>;

export interface RawExportLine {
  id?: string;
  data?: RawFirestoreRecord;
  // Also allow flat document objects directly without `{ id, data }` wrapper
  [key: string]: unknown;
}

export interface MigratedUserRow {
  id: string;
  displayName: string;
  claimCode: string;
  settings: UserSettings;
  createdAt: number;
  updatedAt: number;
}

export interface MigratedOAuthAccountRow {
  provider: "discord";
  providerUserId: string;
  userId: string;
  providerUsername: string;
  createdAt: number;
}

export interface MigratedCharacterRow {
  lodestoneId: number;
  name: string;
  world: string;
  dc: string;
  avatar: string;
  portrait: string;
  bio: string;
  nameday: string;
  gender: number;
  raceId: number | null;
  tribeId: number | null;
  guardianId: number | null;
  townId: number | null;
  freeCompanyId: string | null;
  freeCompanyName: string | null;
  grandCompanyId: number | null;
  grandCompanyRankId: number | null;
  jobLevels: Record<string, number>;
  profilePublic: boolean;
  achievementsPrivate: boolean;
  totalAchievements: number;
  totalAchievementPoints: number;
  playingSince: number | null;
  lastScrapedAt: number | null;
}

export interface MigratedCollectionRow {
  lodestoneId: number;
  kind: "mounts" | "minions" | "achievements";
  data: number[] | Record<string, number>;
  updatedAt: number;
}

export interface MigratedUserCharacterRow {
  userId: string;
  lodestoneId: number;
  position: number;
  encounterIds: number[];
  addedAt: number;
}

export interface MigratedChecklistItemRow {
  id: string;
  userId: string;
  lodestoneId: number;
  kind: ChecklistKind;
  itemKey: string | null;
  customLabel: string | null;
  position: number;
  hidden: boolean;
  lastCompletedAt: number | null;
}

export interface MigrationUserBatch {
  user: MigratedUserRow;
  oauthAccount: MigratedOAuthAccountRow;
  userCharacters: MigratedUserCharacterRow[];
  checklistItems: MigratedChecklistItemRow[];
}

export interface MigrationReport {
  mode: "user-data-only" | "full";
  totalDocsRead: number;
  usersMigrated: number;
  docsSkipped: number;
  skipReasons: Record<string, number>;
  uniqueCharacters: number;
  sharedCharactersMerged: number;
  userCharacterLinks: number;
  charactersSkippedIncomplete: number;
  checklistItemsMigrated: number;
  checklistDefaultsMapped: number;
  checklistCustomPreserved: number;
  totalMountIds: number;
  totalMinionIds: number;
  totalAchievementEntries: number;
  estimatedCollectionJsonBytes: number;
}

/**
 * Reads a field by checking PascalCase and camelCase aliases in order.
 */
export function pickField<T = unknown>(
  obj: RawFirestoreRecord | null | undefined,
  ...keys: string[]
): T | undefined {
  if (!obj || typeof obj !== "object") return undefined;
  for (const key of keys) {
    if (key in obj && obj[key] !== undefined && obj[key] !== null) {
      return obj[key] as T;
    }
  }
  return undefined;
}

export function asRecord(value: unknown): RawFirestoreRecord | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as RawFirestoreRecord;
}

export function asString(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return fallback;
}

export function asInt(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return Math.trunc(value);
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) {
    return Number.parseInt(value.trim(), 10);
  }
  return fallback;
}

export function asBool(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  return fallback;
}

/**
 * Parses Firestore timestamps (ISO-8601 RFC3339 strings, `{ _seconds }` / `{ seconds }` objects,
 * or numeric Unix seconds/milliseconds) into Unix seconds, returning `null` if zero or invalid.
 */
export function parseUnixSeconds(value: unknown): number | null {
  if (value === null || value === undefined) return null;

  if (typeof value === "number" && Number.isFinite(value)) {
    if (value <= 0) return null;
    // Detect millisecond timestamps (> year 2286 in seconds)
    const sec = value > 1e11 ? Math.floor(value / 1000) : Math.floor(value);
    return sec > 0 ? sec : null;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (/^\d+$/.test(trimmed)) {
      return parseUnixSeconds(Number.parseInt(trimmed, 10));
    }
    const ms = Date.parse(trimmed);
    if (!Number.isFinite(ms) || ms <= 0) return null;
    const sec = Math.floor(ms / 1000);
    // Reject Go zero time ("0001-01-01T00:00:00Z")
    return sec > 0 ? sec : null;
  }

  const rec = asRecord(value);
  if (rec) {
    const rawSec = pickField<number>(rec, "_seconds", "seconds", "Seconds");
    if (typeof rawSec === "number" && Number.isFinite(rawSec) && rawSec > 0) {
      return Math.floor(rawSec);
    }
  }

  return null;
}

/**
 * Parses v1 `NextDailyReset` / `NextWeeklyReset` values into Unix milliseconds.
 * In v1 `Checklist.vue`, these are stored as `Date.now()` milliseconds, though very old docs may be 0.
 */
export function parseResetMs(value: unknown): number {
  const num = asInt(value, 0);
  if (num <= 0) return 0;
  // Normalize seconds-valued reset timestamps if any legacy record stored seconds
  return num < 1e11 ? num * 1000 : num;
}
