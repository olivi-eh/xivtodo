import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from "cloudflare:workers";
import { NonRetryableError } from "cloudflare:workflows";
import { mergeCollections } from "../core/merge.js";
import { LitestoneScraper, scraperOptionsFromEnv } from "../core/scraper.js";
import {
  CharacterNotFoundError,
  CharacterScrapeResultSchema,
  LitestoneError,
  SelectorMismatchError,
  type CharacterScrapeResult,
  type ExploratoryLevels,
  type ScrapeMode,
  type ScrapedAchievements,
  type ScrapedCollection,
} from "../core/types.js";
import { createScrapeStorage, type JobFailureInfo } from "./storage.js";

export interface ScrapeWorkflowParams {
  jobId: string;
  characterId: number;
  mode: ScrapeMode;
}

const LODESTONE_STEP_CONFIG = {
  retries: {
    limit: 2,
    delay: ({ ctx }: { ctx: { attempt: number } }) => (ctx.attempt === 1 ? "3 seconds" : "10 seconds"),
  },
  timeout: "2 minutes" as const,
};

function rethrowForWorkflow(err: unknown): never {
  if (err instanceof CharacterNotFoundError || err instanceof SelectorMismatchError) {
    // Terminal errors: do not waste retries or risk corrupted DB writes
    throw new NonRetryableError(`${err.code}:${err.message}`);
  }
  if (err instanceof LitestoneError && !err.retryable) {
    throw new NonRetryableError(`${err.code}:${err.message}`);
  }
  throw err;
}

function classifyFailure(err: unknown): JobFailureInfo {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const sepIndex = rawMessage.indexOf(":");
  if (sepIndex > 0) {
    const prefix = rawMessage.slice(0, sepIndex);
    if (/^[A-Z0-9_]+$/.test(prefix)) {
      return {
        code: prefix,
        message: rawMessage.slice(sepIndex + 1),
        isInvalid: prefix === "CHARACTER_NOT_FOUND",
      };
    }
  }
  if (err instanceof LitestoneError) {
    return {
      code: err.code,
      message: err.message,
      isInvalid: err instanceof CharacterNotFoundError,
    };
  }
  return { code: "SCRAPE_FAILED", message: rawMessage };
}

export class ScrapeWorkflow extends WorkflowEntrypoint<Env, ScrapeWorkflowParams> {
  async run(event: WorkflowEvent<ScrapeWorkflowParams>, step: WorkflowStep): Promise<CharacterScrapeResult> {
    const { jobId, characterId, mode } = event.payload;
    const scraper = new LitestoneScraper(scraperOptionsFromEnv(this.env));
    const storage = createScrapeStorage(this.env);

    await step.do("mark-running", async () => {
      await storage.markJobRunning(jobId, event.instanceId);
      console.log(
        JSON.stringify({
          event: "workflow_started",
          jobId,
          characterId,
          mode,
          workflowInstanceId: event.instanceId,
        }),
      );
    });

    try {
      const profileResult = await step.do("scrape-profile", LODESTONE_STEP_CONFIG, async () => {
        try {
          return (await scraper.scrapeProfile(characterId)).data;
        } catch (err) {
          rethrowForWorkflow(err);
        }
      });

      let exploratoryLevels: ExploratoryLevels | null = null;
      let mounts: ScrapedCollection | null = null;
      let minions: ScrapedCollection | null = null;
      let achievements: ScrapedAchievements | null = null;

      if (mode === "full") {
        if (profileResult.profile.profilePublic) {
          exploratoryLevels = await step.do("scrape-class-job", LODESTONE_STEP_CONFIG, async () => {
            try {
              return (await scraper.scrapeClassJob(characterId)).data;
            } catch (err) {
              rethrowForWorkflow(err);
            }
          });
        } else {
          exploratoryLevels = {};
        }

        mounts = await step.do("scrape-mounts", LODESTONE_STEP_CONFIG, async () => {
          try {
            return (await scraper.scrapeMounts(characterId)).data;
          } catch (err) {
            rethrowForWorkflow(err);
          }
        });

        minions = await step.do("scrape-minions", LODESTONE_STEP_CONFIG, async () => {
          try {
            return (await scraper.scrapeMinions(characterId)).data;
          } catch (err) {
            rethrowForWorkflow(err);
          }
        });

        achievements = await step.do("scrape-achievements", LODESTONE_STEP_CONFIG, async () => {
          try {
            return (await scraper.scrapeAchievements(characterId)).data;
          } catch (err) {
            rethrowForWorkflow(err);
          }
        });
      }

      // Fail-closed: validate full payload and apply monotonic merge before any DB write
      const finalResult = await step.do("persist-result", async () => {
        const stored = await storage.getStoredCollections(characterId);
        const merged =
          mode === "full"
            ? mergeCollections({ achievements, mounts, minions }, stored)
            : null;

        const validated = CharacterScrapeResultSchema.parse({
          profile: profileResult.profile,
          jobLevels: profileResult.jobLevels,
          exploratoryLevels,
          achievements: merged ? merged.achievements : null,
          mounts: merged && mounts ? { ids: merged.mounts, unmappedNames: mounts.unmappedNames } : null,
          minions: merged && minions ? { ids: merged.minions, unmappedNames: minions.unmappedNames } : null,
          scrapedAt: Math.floor(Date.now() / 1000),
        });

        await storage.saveCharacterScrape(jobId, validated);

        console.log(
          JSON.stringify({
            event: "workflow_completed",
            jobId,
            characterId,
            mode,
            keptStored: merged?.keptStored ?? null,
            unmappedMounts: mounts?.unmappedNames.length ?? 0,
            unmappedMinions: minions?.unmappedNames.length ?? 0,
          }),
        );

        return validated;
      });

      return finalResult;
    } catch (err) {
      const failure = classifyFailure(err);
      await step.do("mark-failed", async () => {
        await storage.markJobFailed(jobId, characterId, failure);
        console.error(
          JSON.stringify({
            event: "workflow_failed",
            jobId,
            characterId,
            mode,
            code: failure.code,
            message: failure.message,
            isInvalid: Boolean(failure.isInvalid),
          }),
        );
      });
      throw err;
    }
  }
}
