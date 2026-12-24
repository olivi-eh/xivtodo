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
 * Today `litestone` ships with NoopScrapeStorage (standalone / spike) and MemoryScrapeStorage
 * (tests). Once the v2 D1 Drizzle schema (`characters`, `character_collections`,
 * `scrape_jobs`), plug in a `D1ScrapeStorage` implementing this interface without touching any
 * scraper or workflow code.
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

export function createScrapeStorage(_env: Env): ScrapeStorage {
  return new NoopScrapeStorage();
}
