import { WorkerEntrypoint } from "cloudflare:workers";
import { LitestoneScraper, scraperOptionsFromEnv } from "./core/scraper.js";
import type { ScrapeMode, ScrapeOutput } from "./core/types.js";
import { runCanary } from "./worker/canary.js";
import { runHousekeeping } from "./worker/housekeeping.js";
import { handleScrapeQueue } from "./worker/queue.js";

export { ScrapeWorkflow, type ScrapeWorkflowParams } from "./worker/workflow.js";

/**
 * Internal Cloudflare Service Binding RPC surface for the v2 Nuxt Worker
 * (e.g. fast synchronous `basic` bio claim-code verification with zero public HTTP exposure).
 */
export class LitestoneService extends WorkerEntrypoint<Env> {
  async scrapeCharacter(characterId: number, mode: ScrapeMode = "basic"): Promise<ScrapeOutput> {
    if (!Number.isInteger(characterId) || characterId <= 0) {
      throw new Error(`Invalid characterId: ${characterId}`);
    }
    const scraper = new LitestoneScraper(scraperOptionsFromEnv(this.env));
    return scraper.scrapeCharacter(characterId, mode);
  }
}

export default {
  async fetch(): Promise<Response> {
    // Private Worker: no public HTTP surface; reachable only via Queue, Service Binding RPC, and Cron.
    return new Response("Not Found", { status: 404 });
  },

  async queue(batch: MessageBatch<unknown>, env: Env): Promise<void> {
    await handleScrapeQueue(batch, env);
  },

  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(
      Promise.allSettled([runCanary(env, controller.cron), runHousekeeping(env)]).then(
        (results) => {
          for (const res of results) {
            if (res.status === "rejected") {
              console.error(
                JSON.stringify({
                  event: "scheduled_task_rejected",
                  error: res.reason instanceof Error ? res.reason.message : String(res.reason),
                }),
              );
            }
          }
        },
      ),
    );
  },
} satisfies ExportedHandler<Env>;
