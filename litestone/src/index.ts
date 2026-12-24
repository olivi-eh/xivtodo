import { WorkerEntrypoint } from "cloudflare:workers";
import { LitestoneScraper, scraperOptionsFromEnv } from "./core/scraper.js";
import {
  CharacterNotFoundError,
  LitestoneError,
  type ScrapeMode,
  type ScrapeOutput,
} from "./core/types.js";
import { runCanary } from "./worker/canary.js";
import { handleScrapeQueue } from "./worker/queue.js";

export { ScrapeWorkflow, type ScrapeWorkflowParams } from "./worker/workflow.js";

/**
 * Constant-time Bearer token check (hashes both sides to 32-byte SHA-256 digests so token length
 * is never leaked via timing).
 */
async function verifyBearerToken(authHeader: string | null, expectedToken: string): Promise<boolean> {
  if (!authHeader?.startsWith("Bearer ")) return false;
  const provided = authHeader.slice("Bearer ".length).trim();
  if (!provided || !expectedToken) return false;

  const encoder = new TextEncoder();
  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(provided)),
    crypto.subtle.digest("SHA-256", encoder.encode(expectedToken)),
  ]);
  return crypto.subtle.timingSafeEqual(providedHash, expectedHash);
}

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

async function handleSpikeFetch(request: Request, env: Env): Promise<Response> {
  if (request.method !== "GET") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  const url = new URL(request.url);
  if (url.pathname === "/health") {
    return Response.json({ ok: true, mode: "spike" });
  }

  if (url.pathname !== "/spike") {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  if (!env.SPIKE_TOKEN) {
    console.error(JSON.stringify({ event: "spike_missing_token_secret" }));
    return Response.json({ error: "SPIKE_TOKEN secret is not configured" }, { status: 503 });
  }

  const authorized = await verifyBearerToken(request.headers.get("Authorization"), env.SPIKE_TOKEN);
  if (!authorized) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const idRaw = url.searchParams.get("id") ?? "";
  const characterId = Number.parseInt(idRaw, 10);
  if (!/^\d+$/.test(idRaw) || !Number.isFinite(characterId) || characterId <= 0) {
    return Response.json({ error: "Query param 'id' must be a positive integer Lodestone ID" }, { status: 400 });
  }

  const modeParam = url.searchParams.get("mode") ?? "full";
  if (modeParam !== "full" && modeParam !== "basic") {
    return Response.json({ error: "Query param 'mode' must be 'full' or 'basic'" }, { status: 400 });
  }

  const scraper = new LitestoneScraper(scraperOptionsFromEnv(env));
  try {
    const output = await scraper.scrapeCharacter(characterId, modeParam);
    console.log(
      JSON.stringify({
        event: "spike_scrape_ok",
        characterId,
        mode: modeParam,
        metrics: output.metrics,
        unmappedMounts: output.result.mounts?.unmappedNames.length ?? 0,
        unmappedMinions: output.result.minions?.unmappedNames.length ?? 0,
      }),
    );
    return Response.json(output);
  } catch (err) {
    const status =
      err instanceof CharacterNotFoundError ? 404 : err instanceof LitestoneError && err.retryable ? 503 : 502;
    const code = err instanceof LitestoneError ? err.code : "INTERNAL_ERROR";
    const message = err instanceof Error ? err.message : String(err);
    console.error(
      JSON.stringify({
        event: "spike_scrape_error",
        characterId,
        mode: modeParam,
        status,
        code,
        error: message,
      }),
    );
    return Response.json({ error: message, code }, { status });
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Production Worker has no public HTTP surface; only the opt-in `spike` env exposes `/spike`
    if (env.SPIKE_MODE !== "true") {
      return new Response("Not Found", { status: 404 });
    }
    return handleSpikeFetch(request, env);
  },

  async queue(batch: MessageBatch<unknown>, env: Env): Promise<void> {
    await handleScrapeQueue(batch, env);
  },

  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(runCanary(env, controller.cron));
  },
} satisfies ExportedHandler<Env>;
