import {
  foreignKey,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

export type OAuthProvider = "discord" | "google" | "github";
export type CollectionKind = "mounts" | "minions" | "achievements";
export type ChecklistKind = "daily" | "weekly" | "adhoc";
export type ScrapeJobMode = "full" | "basic";
export type ScrapeJobStatus = "queued" | "running" | "done" | "failed";

export interface UserSettings {
  spoilersOption: 0 | 1 | 2;
  patchNumsOption: 0 | 1 | 2;
  themeOption: 0 | 1 | 2;
  latestNewsSeen: number;
  latestCountdownSeen: number;
}

export interface ExploratoryLevels {
  eureka?: number;
  bozja?: number;
  occultCrescent?: number;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  spoilersOption: 0,
  patchNumsOption: 0,
  themeOption: 0,
  latestNewsSeen: 0,
  latestCountdownSeen: 0,
};

/**
 * Stored JSON payload for character_collections.data:
 * - mounts / minions: sorted array of numeric IDs
 * - achievements: map of stringified achievement ID -> unix unlock timestamp (seconds)
 */
export type CharacterCollectionData = number[] | Record<string, number>;

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  displayName: text("display_name").notNull(),
  claimCode: text("claim_code").notNull(),
  settings: text("settings", { mode: "json" }).$type<UserSettings>().notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const oauthAccounts = sqliteTable(
  "oauth_accounts",
  {
    provider: text("provider").$type<OAuthProvider>().notNull(),
    providerUserId: text("provider_user_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    providerUsername: text("provider_username").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.provider, table.providerUserId] }),
    index("idx_oauth_accounts_user_id").on(table.userId),
  ],
);

export const sessions = sqliteTable(
  "sessions",
  {
    idHash: text("id_hash").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    deviceLabel: text("device_label").notNull(),
    lastUsedAt: integer("last_used_at").notNull(),
    expiresAt: integer("expires_at").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("idx_sessions_user_id").on(table.userId),
    index("idx_sessions_expires_at").on(table.expiresAt),
  ],
);

export const characters = sqliteTable(
  "characters",
  {
    lodestoneId: integer("lodestone_id").primaryKey(),
    name: text("name").notNull().default(""),
    world: text("world").notNull().default(""),
    dc: text("dc").notNull().default(""),
    avatar: text("avatar").notNull().default(""),
    portrait: text("portrait").notNull().default(""),
    bio: text("bio").notNull().default(""),
    nameday: text("nameday").notNull().default(""),
    gender: integer("gender").notNull().default(0),
    raceId: integer("race_id"),
    tribeId: integer("tribe_id"),
    guardianId: integer("guardian_id"),
    townId: integer("town_id"),
    freeCompanyId: text("free_company_id"),
    freeCompanyName: text("free_company_name"),
    grandCompanyId: integer("grand_company_id"),
    grandCompanyRankId: integer("grand_company_rank_id"),
    jobLevels: text("job_levels", { mode: "json" })
      .$type<Record<string, number>>()
      .notNull()
      .default({}),
    exploratoryLevels: text("exploratory_levels", { mode: "json" })
      .$type<ExploratoryLevels>()
      .notNull()
      .default({}),
    profilePublic: integer("profile_public", { mode: "boolean" }).notNull().default(true),
    achievementsPrivate: integer("achievements_private", { mode: "boolean" })
      .notNull()
      .default(false),
    totalAchievements: integer("total_achievements").notNull().default(0),
    totalAchievementPoints: integer("total_achievement_points").notNull().default(0),
    playingSince: integer("playing_since"),
    isPublic: integer("is_public", { mode: "boolean" }).notNull().default(false),
    verifiedOwnerUserId: text("verified_owner_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    lastScrapedAt: integer("last_scraped_at"),
    isInvalid: integer("is_invalid", { mode: "boolean" }).notNull().default(false),
  },
  (table) => [index("idx_characters_verified_owner").on(table.verifiedOwnerUserId)],
);

export const userCharacters = sqliteTable(
  "user_characters",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lodestoneId: integer("lodestone_id")
      .notNull()
      .references(() => characters.lodestoneId, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    encounterIds: text("encounter_ids", { mode: "json" }).$type<number[]>().notNull().default([]),
    addedAt: integer("added_at").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.lodestoneId] }),
    index("idx_user_characters_user_pos").on(table.userId, table.position),
  ],
);

export const characterCollections = sqliteTable(
  "character_collections",
  {
    lodestoneId: integer("lodestone_id")
      .notNull()
      .references(() => characters.lodestoneId, { onDelete: "cascade" }),
    kind: text("kind").$type<CollectionKind>().notNull(),
    data: text("data", { mode: "json" }).$type<CharacterCollectionData>().notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [primaryKey({ columns: [table.lodestoneId, table.kind] })],
);

export const checklistItems = sqliteTable(
  "checklist_items",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    lodestoneId: integer("lodestone_id").notNull(),
    kind: text("kind").$type<ChecklistKind>().notNull(),
    itemKey: text("item_key"),
    customLabel: text("custom_label"),
    position: integer("position").notNull().default(0),
    hidden: integer("hidden", { mode: "boolean" }).notNull().default(false),
    lastCompletedAt: integer("last_completed_at"),
  },
  (table) => [
    foreignKey({
      columns: [table.userId, table.lodestoneId],
      foreignColumns: [userCharacters.userId, userCharacters.lodestoneId],
      name: "fk_checklist_user_character",
    }).onDelete("cascade"),
    index("idx_checklist_user_char_kind").on(
      table.userId,
      table.lodestoneId,
      table.kind,
      table.position,
    ),
  ],
);

export const scrapeJobs = sqliteTable(
  "scrape_jobs",
  {
    id: text("id").primaryKey(),
    lodestoneId: integer("lodestone_id").notNull(),
    requestedByUserId: text("requested_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    workflowInstanceId: text("workflow_instance_id"),
    mode: text("mode").$type<ScrapeJobMode>().notNull().default("full"),
    status: text("status").$type<ScrapeJobStatus>().notNull().default("queued"),
    errorCode: text("error_code"),
    errorMessage: text("error_message"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
    completedAt: integer("completed_at"),
  },
  (table) => [
    index("idx_scrape_jobs_char_status").on(table.lodestoneId, table.status),
    index("idx_scrape_jobs_created_at").on(table.createdAt),
  ],
);
