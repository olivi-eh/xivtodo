import { z } from "zod";

export type ScrapeMode = "full" | "basic";

export const ScrapedCharacterProfileSchema = z.object({
  lodestoneId: z.number().int().positive(),
  name: z.string().min(1),
  world: z.string().min(1),
  dc: z.string().min(1),
  avatar: z.string().url(),
  portrait: z.string().url(),
  bio: z.string(),
  profilePublic: z.boolean(),
  raceId: z.number().int().positive().nullable(),
  tribeId: z.number().int().positive().nullable(),
  gender: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  nameday: z.string(),
  guardianId: z.number().int().positive().nullable(),
  townId: z.number().int().positive().nullable(),
  freeCompanyId: z.string().nullable(),
  freeCompanyName: z.string().nullable(),
  grandCompanyId: z.number().int().positive().nullable(),
  grandCompanyRankId: z.number().int().positive().nullable(),
});

export type ScrapedCharacterProfile = z.infer<typeof ScrapedCharacterProfileSchema>;

export const ScrapedAchievementsSchema = z.object({
  private: z.boolean(),
  totalAchievements: z.number().int().nonnegative(),
  totalAchievementPoints: z.number().int().nonnegative(),
  /** Map of numeric achievement ID (stringified key in JSON) -> unix timestamp (seconds) */
  achievements: z.record(z.string(), z.number().int().nonnegative()),
  /** Derived from achievement #789 ("Complete 10 unique quests."), unix seconds or null */
  playingSince: z.number().int().nonnegative().nullable(),
});

export type ScrapedAchievements = z.infer<typeof ScrapedAchievementsSchema>;

export const ScrapedCollectionSchema = z.object({
  ids: z.array(z.number().int().positive()),
  unmappedNames: z.array(z.string()),
});

export type ScrapedCollection = z.infer<typeof ScrapedCollectionSchema>;

export const ExploratoryLevelsSchema = z.object({
  eureka: z.number().int().min(1).max(200).optional(),
  bozja: z.number().int().min(1).max(200).optional(),
  occultCrescent: z.number().int().min(1).max(200).optional(),
});

export type ExploratoryLevels = z.infer<typeof ExploratoryLevelsSchema>;

export const CharacterScrapeResultSchema = z.object({
  profile: ScrapedCharacterProfileSchema,
  /** Flat { [jobId]: level } map (job IDs 1–43) */
  jobLevels: z.record(z.string(), z.number().int().min(1).max(200)),
  /** Exploratory mission levels parsed from /class_job/ (null on basic scrapes) */
  exploratoryLevels: ExploratoryLevelsSchema.nullable().default(null),
  achievements: ScrapedAchievementsSchema.nullable(),
  mounts: ScrapedCollectionSchema.nullable(),
  minions: ScrapedCollectionSchema.nullable(),
  scrapedAt: z.number().int().positive(),
});

export type CharacterScrapeResult = z.infer<typeof CharacterScrapeResultSchema>;

export interface SectionTiming {
  durationMs: number;
  requests: number;
  bytes: number;
}

export interface ScrapeMetrics {
  totalDurationMs: number;
  totalRequests: number;
  totalBytes: number;
  sections: {
    profile: SectionTiming;
    classJob?: SectionTiming;
    achievements?: SectionTiming;
    mounts?: SectionTiming;
    minions?: SectionTiming;
  };
}

export interface ScrapeOutput {
  result: CharacterScrapeResult;
  metrics: ScrapeMetrics;
}

export class LitestoneError extends Error {
  readonly code: string;
  readonly retryable: boolean;

  constructor(code: string, message: string, retryable: boolean) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.retryable = retryable;
  }
}

/** HTTP 404 from Lodestone — character does not exist; terminal (non-retryable). */
export class CharacterNotFoundError extends LitestoneError {
  readonly characterId: number;

  constructor(characterId: number) {
    super("CHARACTER_NOT_FOUND", `Lodestone character ${characterId} not found (404)`, false);
    this.characterId = characterId;
  }
}

/**
 * Required structural CSS selector or markup anchor is missing on a 200 response.
 * Fail-closed: never write partial/corrupted records to the database.
 */
export class SelectorMismatchError extends LitestoneError {
  readonly section: string;
  readonly selector: string;

  constructor(section: string, selector: string, detail: string) {
    super("SELECTOR_MISMATCH", `[${section}] selector mismatch (${selector}): ${detail}`, false);
    this.section = section;
    this.selector = selector;
  }
}

/**
 * Lodestone returned 200 with truncated/throttled content or fewer entities than reported total.
 * Retryable with backoff (3s, 10s).
 */
export class IncompleteScrapeError extends LitestoneError {
  readonly section: string;

  constructor(section: string, detail: string) {
    super("INCOMPLETE_SCRAPE", `[${section}] incomplete scrape: ${detail}`, true);
    this.section = section;
  }
}

/** Lodestone is undergoing maintenance (HTTP 503 or maintenance banner). Retryable. */
export class LodestoneMaintenanceError extends LitestoneError {
  constructor(detail = "Lodestone is undergoing maintenance") {
    super("LODESTONE_MAINTENANCE", detail, true);
  }
}

/** Transient HTTP/network failure (429, 5xx, timeout). Retryable. */
export class LodestoneFetchError extends LitestoneError {
  readonly status?: number;
  readonly retryAfterMs?: number;

  constructor(message: string, status?: number, retryAfterMs?: number) {
    super("LODESTONE_FETCH_ERROR", message, true);
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }
}
