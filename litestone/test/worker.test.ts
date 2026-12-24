import { env, SELF } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import { LitestoneScraper } from "../src/core/scraper.js";
import {
  CharacterNotFoundError,
  LodestoneFetchError,
  LodestoneMaintenanceError,
} from "../src/core/types.js";
import worker from "../src/index.js";
import { runCanary } from "../src/worker/canary.js";
import { handleScrapeQueue } from "../src/worker/queue.js";
import { MemoryScrapeStorage } from "../src/worker/storage.js";
import achievementsPrivateHtml from "./fixtures/achievements-private.html?raw";
import minionsMobileHtml from "./fixtures/minions-mobile.html?raw";
import mountsMobileHtml from "./fixtures/mounts-mobile.html?raw";
import profilePublicHtml from "./fixtures/profile-public.html?raw";

function makeAchievementPageHtml(total: number, page: number, totalPages: number, ids: number[]): string {
  const items = ids
    .map(
      (id) => `
      <a href="/lodestone/character/39761778/achievement/detail/${id}/" class="entry__achievement">
        <div class="entry__achievement--list">
          <time class="entry__activity__time">
            <script>document.getElementById('d-${id}').innerHTML = ldst_strftime(${1600000000 + id}, 'YMD');</script>
          </time>
        </div>
      </a>`,
    )
    .join("\n");

  return `
    <html><body>
      <div class="parts__total">${total} Total</div>
      <div class="achievement__point">${total * 10}</div>
      <li class="btn__pager__current">Page ${page} of ${totalPages}</li>
      ${items}
    </body></html>
  `;
}

function createMockFetch(routes: Record<string, { status?: number; body: string; headers?: Record<string, string> }>) {
  const seenRequests: Array<{ url: string; userAgent: string | null }> = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const headers = new Headers(init?.headers);
    seenRequests.push({ url, userAgent: headers.get("User-Agent") });

    const parsed = new URL(url);
    const key = `${parsed.pathname}${parsed.search}`;
    const match = routes[key];
    if (!match) {
      return new Response("Not Found", { status: 404 });
    }
    return new Response(match.body, {
      status: match.status ?? 200,
      headers: { "Content-Type": "text/html; charset=utf-8", ...(match.headers ?? {}) },
    });
  };
  return { fetchImpl, seenRequests };
}

describe("LitestoneScraper end-to-end (mocked Lodestone inside workerd)", () => {
  it("scrapes full character across paginated achievements and uses mobile UA for mounts/minions", async () => {
    const { fetchImpl, seenRequests } = createMockFetch({
      "/lodestone/character/39761778/": { body: profilePublicHtml },
      "/lodestone/character/39761778/mount/": { body: mountsMobileHtml },
      "/lodestone/character/39761778/minion/": { body: minionsMobileHtml },
      "/lodestone/character/39761778/achievement/": {
        body: makeAchievementPageHtml(3, 1, 2, [789, 1001]),
      },
      "/lodestone/character/39761778/achievement/?page=2": {
        body: makeAchievementPageHtml(3, 2, 2, [1002]),
      },
    });

    const scraper = new LitestoneScraper({ fetchImpl, batchDelayMs: 0 });
    const { result, metrics } = await scraper.scrapeCharacter(39761778, "full");

    expect(result.profile.name).toBe("Jefferson Keycats");
    expect(result.achievements?.totalAchievements).toBe(3);
    expect(result.achievements?.playingSince).toBe(1600000789);
    expect(Object.keys(result.achievements!.achievements)).toHaveLength(3);
    expect(result.mounts?.ids).toHaveLength(49);
    expect(result.minions?.ids).toHaveLength(181);
    expect(metrics.totalRequests).toBe(5);

    const mountReq = seenRequests.find((r) => r.url.endsWith("/mount/"));
    const profileReq = seenRequests.find((r) => r.url.endsWith("/39761778/"));
    expect(mountReq?.userAgent).toContain("Mobile");
    expect(profileReq?.userAgent).not.toContain("Mobile");
  });

  it("respects polite batchDelayMs pacing between achievement batches", async () => {
    const { fetchImpl } = createMockFetch({
      "/lodestone/character/39761778/achievement/": {
        body: makeAchievementPageHtml(3, 1, 3, [789]),
      },
      "/lodestone/character/39761778/achievement/?page=2": {
        body: makeAchievementPageHtml(3, 2, 3, [1001]),
      },
      "/lodestone/character/39761778/achievement/?page=3": {
        body: makeAchievementPageHtml(3, 3, 3, [1002]),
      },
    });

    const start = Date.now();
    const scraper = new LitestoneScraper({ fetchImpl, achievementConcurrency: 1, batchDelayMs: 30 });
    const { data } = await scraper.scrapeAchievements(39761778);
    const elapsed = Date.now() - start;

    expect(Object.keys(data.achievements)).toHaveLength(3);
    expect(elapsed).toBeGreaterThanOrEqual(50);
  });

  it("supports basic mode with a single HTML request", async () => {
    const { fetchImpl, seenRequests } = createMockFetch({
      "/lodestone/character/39761778/": { body: profilePublicHtml },
    });
    const scraper = new LitestoneScraper({ fetchImpl, batchDelayMs: 0 });
    const { result, metrics } = await scraper.scrapeCharacter(39761778, "basic");

    expect(seenRequests).toHaveLength(1);
    expect(metrics.totalRequests).toBe(1);
    expect(result.profile.name).toBe("Jefferson Keycats");
    expect(result.achievements).toBeNull();
    expect(result.mounts).toBeNull();
    expect(result.minions).toBeNull();
  });

  it("handles private achievements (403) without paginating", async () => {
    const { fetchImpl, seenRequests } = createMockFetch({
      "/lodestone/character/32842664/": { body: profilePublicHtml },
      "/lodestone/character/32842664/mount/": { body: mountsMobileHtml },
      "/lodestone/character/32842664/minion/": { body: minionsMobileHtml },
      "/lodestone/character/32842664/achievement/": { status: 403, body: achievementsPrivateHtml },
    });

    const scraper = new LitestoneScraper({ fetchImpl, batchDelayMs: 0 });
    const { result } = await scraper.scrapeCharacter(32842664, "full");
    expect(result.achievements?.private).toBe(true);
    expect(seenRequests.filter((r) => r.url.includes("/achievement/"))).toHaveLength(1);
  });

  it("throws CharacterNotFoundError on 404, LodestoneMaintenanceError on 503, and LodestoneFetchError on 429", async () => {
    const notFound = new LitestoneScraper({ fetchImpl: createMockFetch({}).fetchImpl });
    await expect(notFound.scrapeProfile(99999999)).rejects.toThrow(CharacterNotFoundError);

    const maint = new LitestoneScraper({
      fetchImpl: createMockFetch({
        "/lodestone/character/1/": { status: 503, body: "Maintenance" },
      }).fetchImpl,
    });
    await expect(maint.scrapeProfile(1)).rejects.toThrow(LodestoneMaintenanceError);

    const limited = new LitestoneScraper({
      fetchImpl: createMockFetch({
        "/lodestone/character/1/": { status: 429, body: "Too Many Requests", headers: { "Retry-After": "12" } },
      }).fetchImpl,
    });
    await expect(limited.scrapeProfile(1)).rejects.toSatisfy(
      (err: unknown) => err instanceof LodestoneFetchError && err.status === 429 && err.retryAfterMs === 12_000,
    );
  });
});

describe("Worker HTTP isolation & spike auth", () => {
  it("returns 404 on production fetch() when SPIKE_MODE is false", async () => {
    const res = await SELF.fetch("https://litestone.local/spike?id=39761778");
    expect(res.status).toBe(404);
  });

  it("enforces Bearer SPIKE_TOKEN in spike mode", async () => {
    const spikeEnvNoSecret: Env = { ...env, SPIKE_MODE: "true", SPIKE_TOKEN: undefined };
    const noSecretRes = await worker.fetch(new Request("https://spike.local/spike?id=39761778"), spikeEnvNoSecret);
    expect(noSecretRes.status).toBe(503);

    const spikeEnv: Env = { ...env, SPIKE_MODE: "true", SPIKE_TOKEN: "super-secret-token" };
    const missingAuth = await worker.fetch(new Request("https://spike.local/spike?id=39761778"), spikeEnv);
    expect(missingAuth.status).toBe(401);

    const wrongAuth = await worker.fetch(
      new Request("https://spike.local/spike?id=39761778", {
        headers: { Authorization: "Bearer wrong-token" },
      }),
      spikeEnv,
    );
    expect(wrongAuth.status).toBe(401);

    const badId = await worker.fetch(
      new Request("https://spike.local/spike?id=abc", {
        headers: { Authorization: "Bearer super-secret-token" },
      }),
      spikeEnv,
    );
    expect(badId.status).toBe(400);
  });
});

describe("Queue consumer & canary", () => {
  it("starts workflow idempotently on valid messages and acks duplicates & malformed messages", async () => {
    const created: Array<{ id: string; params: unknown }> = [];
    const mockWorkflow = {
      create: vi.fn(async (opts: { id: string; params: unknown }) => {
        if (created.some((c) => c.id === opts.id)) {
          throw new Error("Workflow instance already exists");
        }
        created.push(opts);
        return { id: opts.id };
      }),
    } as unknown as Workflow;

    const acks: string[] = [];
    const retries: string[] = [];
    const mkMsg = (id: string, body: unknown) =>
      ({
        id,
        body,
        timestamp: new Date(),
        attempts: 1,
        ack: () => acks.push(id),
        retry: () => retries.push(id),
      }) as unknown as Message<unknown>;

    const batch = {
      queue: "litestone-scrape-jobs",
      messages: [
        mkMsg("m1", { jobId: "job-1", characterId: 39761778, mode: "full" }),
        mkMsg("m2", { jobId: "job-1", characterId: 39761778, mode: "full" }), // duplicate
        mkMsg("m3", { bad: true }), // invalid payload
      ],
      ackAll: () => {},
      retryAll: () => {},
    } as unknown as MessageBatch<unknown>;

    await handleScrapeQueue(batch, { ...env, SCRAPE_WORKFLOW: mockWorkflow });

    expect(created).toHaveLength(1);
    expect(acks).toEqual(["m1", "m2", "m3"]);
    expect(retries).toEqual([]);
  });

  it("runs daily 1-character canary and reports selector failures", async () => {
    const healthy = createMockFetch({
      "/lodestone/character/39761778/": { body: profilePublicHtml },
      "/lodestone/character/39761778/mount/": { body: mountsMobileHtml },
      "/lodestone/character/39761778/minion/": { body: minionsMobileHtml },
      "/lodestone/character/39761778/achievement/": {
        body: makeAchievementPageHtml(2, 1, 1, [789, 1001]),
      },
    });
    const okReport = await runCanary(env, "0 6 * * *", healthy.fetchImpl);
    expect(okReport.ok).toBe(true);
    expect(okReport.summary?.achievements).toBe(2);

    const broken = createMockFetch({
      "/lodestone/character/39761778/": { body: "<html><body>broken</body></html>" },
    });
    const failReport = await runCanary(env, "0 6 * * *", broken.fetchImpl);
    expect(failReport.ok).toBe(false);
    expect(failReport.error?.code).toBe("INCOMPLETE_SCRAPE");
  });

  it("tracks MemoryScrapeStorage job lifecycle cleanly", async () => {
    const storage = new MemoryScrapeStorage();
    await storage.markJobRunning("job-42", "wf-42");
    expect(storage.jobs.get("job-42")?.status).toBe("running");

    await storage.markJobFailed("job-42", 99999999, {
      code: "CHARACTER_NOT_FOUND",
      message: "404",
      isInvalid: true,
    });
    expect(storage.jobs.get("job-42")?.status).toBe("failed");
    expect(storage.invalidCharacters.has(99999999)).toBe(true);
  });
});
