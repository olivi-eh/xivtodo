# litestone

Lightweight TypeScript Lodestone scraper running on **Cloudflare Workers** (Queues + Workflows + Cron + Service Binding RPC), built for XIV ToDo v2 to replace the v1 Go Cloud Function (`godestone/`).

## Architecture

`litestone` is split into two cleanly separated layers:

1. **Pure TypeScript scraper core (`src/core/`)**
   - Uses native `fetch()` + [`linkedom/worker`](https://github.com/WebReflection/linkedom) — **HTML only**, never downloading images, CSS, fonts, or page JavaScript (no headless browser).
   - Pre-strips `<head>`, `<style>`, `<svg>`, and non-timestamp `<script>` blocks before DOM parsing to stay well inside Workers' 128 MB isolate limit.
   - Extracts all 34 ClassJob levels directly from the main profile page's `.character__level__list` (saving a separate `/class_job/` fetch on every scrape).
   - Uses a **mobile User-Agent** on `/mount/` and `/minion/` so Lodestone server-renders mount/minion names instead of empty desktop AJAX shells.
   - Paginates `/achievement/?page=1..N` (50/page) in polite bounded batches (default `ACHIEVEMENT_CONCURRENCY=2`, `BATCH_DELAY_MS=250` configurable in `wrangler.jsonc`) and skips pagination immediately on HTTP 403 private achievements.
   - All CSS selectors live in [`data/selectors.json`](./data/selectors.json), and English name → game ID lookup maps live in [`data/`](./data/).

2. **Private Cloudflare Worker (`src/worker/`, `src/index.ts`)**
   - **Private by default:** Sets `workers_dev: false`, `preview_urls: false`, and unconditionally returns `404` from `fetch()`. It is only reachable through internal Cloudflare Queue bindings, Service Binding RPC (`LitestoneService`), and the daily Cron Trigger.
   - **Queue consumer (`src/worker/queue.ts`):** Validates incoming `{ jobId, characterId, mode }` messages with Zod and starts `ScrapeWorkflow` idempotently using `jobId` as the Workflow instance ID (`max_concurrency: 1`).
   - **Durable Workflow (`src/worker/workflow.ts`):** Scrapes profile, mounts, minions, and achievements as separate durable steps with `3s` / `10s` backoff retries on transient/throttled scrapes, immediate `NonRetryableError` on 404 or broken CSS, and D1 persistence via `D1ScrapeStorage` (`src/worker/storage.ts`) wired to `@xivtodo/db`.
   - **Daily canary and housekeeping (`src/worker/canary.ts`, `src/worker/housekeeping.ts`):** Runs once daily (`0 6 * * *`) to check a single public canary character (`CANARY_CHARACTER_ID`, default `39761778` — never re-polls user characters) and prune expired `sessions`, time out stuck `scrape_jobs` (>1h), and delete terminal `scrape_jobs` older than 30 days.

## Fail-closed safety guarantees

If Lodestone changes its HTML/CSS markup or serves a throttled "HTTP 200 but truncated" page, `litestone` **never writes partial or corrupted data to the database**:

- Every parser asserts required structural DOM anchors (distinguishing e.g. a genuine empty `.parts__zero` page from a broken `.mount__list` selector) and validates parsed totals (`scrapedCount >= totalAchievements`, `parsedMounts >= Total`, `parsedMinions >= Total`).
- Any `SelectorMismatchError` or `IncompleteScrapeError` aborts the Workflow *before* `persist-result` runs — `characters` and `character_collections` remain untouched, and only `scrape_jobs` is marked `failed`.
- Before persisting, `CharacterScrapeResultSchema` (Zod) validates the entire payload and `mergeCollections()` enforces v1's monotonic `keepCollectedEntities` guard so collections never shrink (except clearing achievements when a character turns them private).

## Commands

Run from `litestone/` (or from the repository root with `--workspace=litestone`):

```sh
npm run data:bootstrap   # Regenerate data/{mounts,minions}.json from local v1 dbs
npm run data:refresh     # Fetch fresh mounts/minions maps directly from FFXIV Collect API
npm run cf-typegen       # Regenerate worker-configuration.d.ts from wrangler.jsonc
npm run typecheck        # Strict TypeScript check
npm test                 # Run Vitest suite inside local workerd runtime (offline)
npm run deploy:staging   # Deploy litestone-staging Worker
```

## Canary failure webhook alerting

The daily Cron canary (`0 6 * * *`) always writes structured JSON to Cloudflare Workers Logs & Traces. To receive proactive alerts when a selector breaks or a new patch adds unmapped mounts/minions:

1. Create a private Discord channel webhook (or compatible JSON webhook endpoint).
2. Store it as a Wrangler secret on the deployed Worker:
   ```sh
   npx wrangler secret put CANARY_WEBHOOK_URL --env staging
   ```
3. (Optional) Adjust `CANARY_CHARACTER_ID` in `wrangler.jsonc` if you ever want to switch from `39761778`.

## Adding a new field or updating a selector

- **CSS selector changed on Lodestone:** Edit `data/selectors.json`, update the corresponding HTML fixture in `test/fixtures/`, and run `npm test`.
- **Scraping a new Lodestone field (e.g. Occult Crescent level or Title):**
  1. Add the selector to `data/selectors.json` and assert it in `test/parsers.test.ts`.
  2. Extract the field in the corresponding parser (`src/core/parsers/`) and add it to the Zod schema in `src/core/types.ts`.
  3. Add the matching column/mapping in `@xivtodo/db` (`packages/db/src/schema.ts`) and `D1ScrapeStorage`.
