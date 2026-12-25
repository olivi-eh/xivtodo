import { LodestoneFetcher, type FetchImpl } from "./fetcher.js";
import { assembleAchievements, parseAchievementPageHtml } from "./parsers/achievements.js";
import { parseClassJobHtml } from "./parsers/class-job.js";
import { parseCollectionHtml } from "./parsers/collections.js";
import { parseProfileHtml, type ParsedProfilePage } from "./parsers/profile.js";
import { formatLodestonePath, selectors } from "./selectors.js";
import {
  CharacterScrapeResultSchema,
  type ExploratoryLevels,
  type ScrapeMetrics,
  type ScrapeMode,
  type ScrapeOutput,
  type ScrapedAchievements,
  type ScrapedCollection,
  type SectionTiming,
} from "./types.js";

export interface LitestoneScraperOptions {
  baseUrl?: string;
  fetchImpl?: FetchImpl;
  timeoutMs?: number;
  /** Max parallel achievement page requests per batch (default 2; keep <= 4 under Workers' 6-conn cap). */
  achievementConcurrency?: number;
  /** Polite pause in milliseconds between achievement page batches (default 250ms). */
  batchDelayMs?: number;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function scraperOptionsFromEnv(env: {
  LODESTONE_BASE_URL?: string;
  ACHIEVEMENT_CONCURRENCY?: string;
  BATCH_DELAY_MS?: string;
}): LitestoneScraperOptions {
  const concurrency = env.ACHIEVEMENT_CONCURRENCY ? Number.parseInt(env.ACHIEVEMENT_CONCURRENCY, 10) : undefined;
  const delay = env.BATCH_DELAY_MS ? Number.parseInt(env.BATCH_DELAY_MS, 10) : undefined;
  return {
    baseUrl: env.LODESTONE_BASE_URL,
    achievementConcurrency: Number.isFinite(concurrency) ? concurrency : undefined,
    batchDelayMs: Number.isFinite(delay) ? delay : undefined,
  };
}

export class LitestoneScraper {
  private readonly fetcher: LodestoneFetcher;
  private readonly achievementConcurrency: number;
  private readonly batchDelayMs: number;

  constructor(options: LitestoneScraperOptions = {}) {
    this.fetcher = new LodestoneFetcher({
      baseUrl: options.baseUrl,
      fetchImpl: options.fetchImpl,
      timeoutMs: options.timeoutMs,
    });
    this.achievementConcurrency = Math.max(1, Math.min(4, options.achievementConcurrency ?? 2));
    this.batchDelayMs = Math.max(0, options.batchDelayMs ?? 250);
  }

  async scrapeProfile(characterId: number): Promise<{ data: ParsedProfilePage; timing: SectionTiming }> {
    const start = Date.now();
    const path = formatLodestonePath(selectors.paths.profile, { id: characterId });
    const { html, rawBytes } = await this.fetcher.fetchHtml(path, { characterId });
    const data = parseProfileHtml(characterId, html);
    return {
      data,
      timing: { durationMs: Date.now() - start, requests: 1, bytes: rawBytes },
    };
  }

  async scrapeClassJob(characterId: number): Promise<{ data: ExploratoryLevels; timing: SectionTiming }> {
    const start = Date.now();
    const path = formatLodestonePath(selectors.paths.classJob, { id: characterId });
    const { html, rawBytes } = await this.fetcher.fetchHtml(path, { characterId });
    const data = parseClassJobHtml(html);
    return {
      data,
      timing: { durationMs: Date.now() - start, requests: 1, bytes: rawBytes },
    };
  }

  async scrapeAchievements(characterId: number): Promise<{ data: ScrapedAchievements; timing: SectionTiming }> {
    const start = Date.now();
    const firstPath = formatLodestonePath(selectors.paths.achievements, { id: characterId });
    const firstRes = await this.fetcher.fetchHtml(firstPath, {
      allowForbidden: true,
      keepTimestampScripts: true,
      characterId,
    });

    let totalRequests = 1;
    let totalBytes = firstRes.rawBytes;

    const firstPage = parseAchievementPageHtml(firstRes.html, firstRes.status, true);
    if (firstPage.private) {
      return {
        data: assembleAchievements(firstPage, []),
        timing: { durationMs: Date.now() - start, requests: totalRequests, bytes: totalBytes },
      };
    }

    const allEntries = [...firstPage.entries];

    // Fetch remaining pages in polite bounded batches to avoid Lodestone burst throttling
    for (let page = 2; page <= firstPage.totalPages; page += this.achievementConcurrency) {
      if (this.batchDelayMs > 0) {
        await sleep(this.batchDelayMs);
      }

      const batchPages: number[] = [];
      for (let p = page; p < page + this.achievementConcurrency && p <= firstPage.totalPages; p++) {
        batchPages.push(p);
      }

      const results = await Promise.all(
        batchPages.map(async (p) => {
          const pagePath = formatLodestonePath(selectors.paths.achievementsPage, {
            id: characterId,
            page: p,
          });
          const res = await this.fetcher.fetchHtml(pagePath, {
            keepTimestampScripts: true,
            characterId,
          });
          const parsed = parseAchievementPageHtml(res.html, res.status, false);
          return { entries: parsed.entries, rawBytes: res.rawBytes };
        }),
      );

      for (const r of results) {
        totalRequests += 1;
        totalBytes += r.rawBytes;
        allEntries.push(...r.entries);
      }
    }

    const data = assembleAchievements(firstPage, allEntries);
    return {
      data,
      timing: { durationMs: Date.now() - start, requests: totalRequests, bytes: totalBytes },
    };
  }

  async scrapeMounts(characterId: number): Promise<{ data: ScrapedCollection; timing: SectionTiming }> {
    const start = Date.now();
    const path = formatLodestonePath(selectors.paths.mounts, { id: characterId });
    const { html, rawBytes } = await this.fetcher.fetchHtml(path, { mobile: true, characterId });
    const data = parseCollectionHtml("mounts", html);
    return {
      data,
      timing: { durationMs: Date.now() - start, requests: 1, bytes: rawBytes },
    };
  }

  async scrapeMinions(characterId: number): Promise<{ data: ScrapedCollection; timing: SectionTiming }> {
    const start = Date.now();
    const path = formatLodestonePath(selectors.paths.minions, { id: characterId });
    const { html, rawBytes } = await this.fetcher.fetchHtml(path, { mobile: true, characterId });
    const data = parseCollectionHtml("minions", html);
    return {
      data,
      timing: { durationMs: Date.now() - start, requests: 1, bytes: rawBytes },
    };
  }

  async scrapeCharacter(characterId: number, mode: ScrapeMode = "full"): Promise<ScrapeOutput> {
    const totalStart = Date.now();
    const profileRes = await this.scrapeProfile(characterId);

    const sections: ScrapeMetrics["sections"] = {
      profile: profileRes.timing,
    };

    let exploratoryLevels: ExploratoryLevels | null = null;
    let achievements: ScrapedAchievements | null = null;
    let mounts: ScrapedCollection | null = null;
    let minions: ScrapedCollection | null = null;

    if (mode === "full") {
      if (profileRes.data.profile.profilePublic) {
        const classJobRes = await this.scrapeClassJob(characterId);
        exploratoryLevels = classJobRes.data;
        sections.classJob = classJobRes.timing;
      } else {
        exploratoryLevels = {};
      }

      // Mounts & minions are lightweight single mobile fetches; run them alongside or sequentially
      const [mountsRes, minionsRes] = await Promise.all([
        this.scrapeMounts(characterId),
        this.scrapeMinions(characterId),
      ]);
      mounts = mountsRes.data;
      minions = minionsRes.data;
      sections.mounts = mountsRes.timing;
      sections.minions = minionsRes.timing;

      const achRes = await this.scrapeAchievements(characterId);
      achievements = achRes.data;
      sections.achievements = achRes.timing;
    }

    const totalRequests =
      sections.profile.requests +
      (sections.classJob?.requests ?? 0) +
      (sections.achievements?.requests ?? 0) +
      (sections.mounts?.requests ?? 0) +
      (sections.minions?.requests ?? 0);
    const totalBytes =
      sections.profile.bytes +
      (sections.classJob?.bytes ?? 0) +
      (sections.achievements?.bytes ?? 0) +
      (sections.mounts?.bytes ?? 0) +
      (sections.minions?.bytes ?? 0);

    const result = CharacterScrapeResultSchema.parse({
      profile: profileRes.data.profile,
      jobLevels: profileRes.data.jobLevels,
      exploratoryLevels,
      achievements,
      mounts,
      minions,
      scrapedAt: Math.floor(Date.now() / 1000),
    });

    return {
      result,
      metrics: {
        totalDurationMs: Date.now() - totalStart,
        totalRequests,
        totalBytes,
        sections,
      },
    };
  }
}
