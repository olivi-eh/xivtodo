import type {
  MigratedCharacterRow,
  MigratedChecklistItemRow,
  MigratedCollectionRow,
  MigratedOAuthAccountRow,
  MigratedUserCharacterRow,
  MigratedUserRow,
} from "./types";

/**
 * Cloudflare D1 limits:
 * - Max SQL statement length: 100 KB (we cap at 80 KB for headroom)
 * - Max row size: 2 MB (we assert every row stays <= 1.5 MB)
 */
export const MAX_STATEMENT_BYTES = 80_000;
export const MAX_ROW_BYTES = 1_500_000;

const encoder = new TextEncoder();

export function utf8ByteLength(str: string): number {
  return encoder.encode(str).byteLength;
}

export function sqlLiteral(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "boolean") return value ? "1" : "0";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return "NULL";
    return String(value);
  }
  // Strip NUL bytes (can break SQLite C string parsers) and escape single quotes
  const clean = value.replace(/\0/g, "").replace(/'/g, "''");
  return `'${clean}'`;
}

export function sqlJson(value: unknown): string {
  return sqlLiteral(JSON.stringify(value));
}

export function formatUserTuple(row: MigratedUserRow): string {
  return `(${sqlLiteral(row.id)}, ${sqlLiteral(row.displayName)}, ${sqlLiteral(row.claimCode)}, ${sqlJson(row.settings)}, ${sqlLiteral(row.createdAt)}, ${sqlLiteral(row.updatedAt)})`;
}

export function formatOAuthAccountTuple(row: MigratedOAuthAccountRow): string {
  return `(${sqlLiteral(row.provider)}, ${sqlLiteral(row.providerUserId)}, ${sqlLiteral(row.userId)}, ${sqlLiteral(row.providerUsername)}, ${sqlLiteral(row.createdAt)})`;
}

export function formatCharacterTuple(row: MigratedCharacterRow): string {
  return `(${[
    sqlLiteral(row.lodestoneId),
    sqlLiteral(row.name),
    sqlLiteral(row.world),
    sqlLiteral(row.dc),
    sqlLiteral(row.avatar),
    sqlLiteral(row.portrait),
    sqlLiteral(row.bio),
    sqlLiteral(row.nameday),
    sqlLiteral(row.gender),
    sqlLiteral(row.raceId),
    sqlLiteral(row.tribeId),
    sqlLiteral(row.guardianId),
    sqlLiteral(row.townId),
    sqlLiteral(row.freeCompanyId),
    sqlLiteral(row.freeCompanyName),
    sqlLiteral(row.grandCompanyId),
    sqlLiteral(row.grandCompanyRankId),
    sqlJson(row.jobLevels),
    sqlLiteral(row.profilePublic),
    sqlLiteral(row.achievementsPrivate),
    sqlLiteral(row.totalAchievements),
    sqlLiteral(row.totalAchievementPoints),
    sqlLiteral(row.playingSince),
    "0", // is_public defaults to false (opt-in)
    "NULL", // verified_owner_user_id defaults to null
    sqlLiteral(row.lastScrapedAt),
    "0", // is_invalid defaults to false
  ].join(", ")})`;
}

export function formatCollectionTuple(row: MigratedCollectionRow): string {
  return `(${sqlLiteral(row.lodestoneId)}, ${sqlLiteral(row.kind)}, ${sqlJson(row.data)}, ${sqlLiteral(row.updatedAt)})`;
}

export function formatUserCharacterTuple(row: MigratedUserCharacterRow): string {
  return `(${sqlLiteral(row.userId)}, ${sqlLiteral(row.lodestoneId)}, ${sqlLiteral(row.position)}, ${sqlJson(row.encounterIds)}, ${sqlLiteral(row.addedAt)})`;
}

export function formatChecklistItemTuple(row: MigratedChecklistItemRow): string {
  return `(${sqlLiteral(row.id)}, ${sqlLiteral(row.userId)}, ${sqlLiteral(row.lodestoneId)}, ${sqlLiteral(row.kind)}, ${sqlLiteral(row.itemKey)}, ${sqlLiteral(row.customLabel)}, ${sqlLiteral(row.position)}, ${sqlLiteral(row.hidden)}, ${sqlLiteral(row.lastCompletedAt)})`;
}

export const SQL_HEADERS = {
  users: {
    prefix: "INSERT INTO users (id, display_name, claim_code, settings, created_at, updated_at) VALUES\n",
    suffix:
      "\nON CONFLICT(id) DO UPDATE SET display_name = excluded.display_name, claim_code = excluded.claim_code, settings = excluded.settings, updated_at = excluded.updated_at;",
  },
  oauthAccounts: {
    prefix:
      "INSERT INTO oauth_accounts (provider, provider_user_id, user_id, provider_username, created_at) VALUES\n",
    suffix:
      "\nON CONFLICT(provider, provider_user_id) DO UPDATE SET provider_username = excluded.provider_username;",
  },
  characters: {
    prefix:
      "INSERT INTO characters (lodestone_id, name, world, dc, avatar, portrait, bio, nameday, gender, race_id, tribe_id, guardian_id, town_id, free_company_id, free_company_name, grand_company_id, grand_company_rank_id, job_levels, profile_public, achievements_private, total_achievements, total_achievement_points, playing_since, is_public, verified_owner_user_id, last_scraped_at, is_invalid) VALUES\n",
    // Preserve is_public and verified_owner_user_id if already set on target DB
    suffix:
      "\nON CONFLICT(lodestone_id) DO UPDATE SET name = excluded.name, world = excluded.world, dc = excluded.dc, avatar = excluded.avatar, portrait = excluded.portrait, bio = excluded.bio, nameday = excluded.nameday, gender = excluded.gender, race_id = excluded.race_id, tribe_id = excluded.tribe_id, guardian_id = excluded.guardian_id, town_id = excluded.town_id, free_company_id = excluded.free_company_id, free_company_name = excluded.free_company_name, grand_company_id = excluded.grand_company_id, grand_company_rank_id = excluded.grand_company_rank_id, job_levels = excluded.job_levels, profile_public = excluded.profile_public, achievements_private = excluded.achievements_private, total_achievements = excluded.total_achievements, total_achievement_points = excluded.total_achievement_points, playing_since = COALESCE(excluded.playing_since, characters.playing_since), last_scraped_at = CASE WHEN characters.last_scraped_at IS NULL OR excluded.last_scraped_at >= characters.last_scraped_at THEN excluded.last_scraped_at ELSE characters.last_scraped_at END;",
  },
  characterStubs: {
    prefix:
      "INSERT INTO characters (lodestone_id, name, world, dc, avatar, portrait, bio, nameday, gender, race_id, tribe_id, guardian_id, town_id, free_company_id, free_company_name, grand_company_id, grand_company_rank_id, job_levels, profile_public, achievements_private, total_achievements, total_achievement_points, playing_since, is_public, verified_owner_user_id, last_scraped_at, is_invalid) VALUES\n",
    // Never overwrite characters that already exist or were already freshly scraped in v2
    suffix: "\nON CONFLICT(lodestone_id) DO NOTHING;",
  },
  characterCollections: {
    prefix: "INSERT INTO character_collections (lodestone_id, kind, data, updated_at) VALUES\n",
    suffix:
      "\nON CONFLICT(lodestone_id, kind) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at;",
  },
  userCharacters: {
    prefix: "INSERT INTO user_characters (user_id, lodestone_id, position, encounter_ids, added_at) VALUES\n",
    suffix:
      "\nON CONFLICT(user_id, lodestone_id) DO UPDATE SET position = excluded.position, encounter_ids = excluded.encounter_ids;",
  },
  checklistItems: {
    prefix:
      "INSERT INTO checklist_items (id, user_id, lodestone_id, kind, item_key, custom_label, position, hidden, last_completed_at) VALUES\n",
    suffix:
      "\nON CONFLICT(id) DO UPDATE SET item_key = excluded.item_key, custom_label = excluded.custom_label, position = excluded.position, hidden = excluded.hidden, last_completed_at = excluded.last_completed_at;",
  },
} as const;

/**
 * Batches row tuples into idempotent multi-row SQL statements strictly bounded by
 * `maxStatementBytes` (default 80 KB, safely under Cloudflare D1's 100 KB limit).
 */
export class SqlStatementBatcher {
  private readonly prefix: string;
  private readonly suffix: string;
  private readonly overheadBytes: number;
  private readonly maxStatementBytes: number;
  private readonly maxRowBytes: number;
  private readonly onStatement: (sql: string) => void;

  private tuples: string[] = [];
  private currentBytes = 0;

  constructor(
    prefix: string,
    suffix: string,
    onStatement: (sql: string) => void,
    options?: { maxStatementBytes?: number; maxRowBytes?: number },
  ) {
    this.prefix = prefix;
    this.suffix = suffix;
    this.overheadBytes = utf8ByteLength(prefix) + utf8ByteLength(suffix);
    this.maxStatementBytes = options?.maxStatementBytes ?? MAX_STATEMENT_BYTES;
    this.maxRowBytes = options?.maxRowBytes ?? MAX_ROW_BYTES;
    this.onStatement = onStatement;
    this.currentBytes = this.overheadBytes;
  }

  push(tuple: string): void {
    const tupleBytes = utf8ByteLength(tuple);
    if (tupleBytes > this.maxRowBytes) {
      throw new Error(`Row tuple exceeds safe D1 row limit (${tupleBytes} > ${this.maxRowBytes} bytes)`);
    }

    const separatorBytes = this.tuples.length > 0 ? 2 : 0; // ",\n"
    if (
      this.tuples.length > 0 &&
      this.currentBytes + separatorBytes + tupleBytes > this.maxStatementBytes
    ) {
      this.flush();
    }

    // Even if a single large row (e.g. heavy achievements JSON) is between 80 KB and 1.5 MB,
    // allow it as a single-row statement only if under D1's 100 KB statement cap; otherwise error loudly.
    if (this.tuples.length === 0 && this.overheadBytes + tupleBytes > 98_000) {
      throw new Error(
        `Single row statement (${this.overheadBytes + tupleBytes} bytes) exceeds D1 100 KB statement limit`,
      );
    }

    this.tuples.push(tuple);
    this.currentBytes += (this.tuples.length > 1 ? 2 : 0) + tupleBytes;
  }

  flush(): void {
    if (this.tuples.length === 0) return;
    const sql = `${this.prefix}${this.tuples.join(",\n")}${this.suffix}`;
    this.onStatement(sql);
    this.tuples = [];
    this.currentBytes = this.overheadBytes;
  }
}
