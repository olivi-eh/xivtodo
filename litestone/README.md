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
   - **Private by default:** Production (`wrangler.jsonc`) sets `workers_dev: false`, `preview_urls: false`, and returns `404` from `fetch()`. It is only reachable through internal Cloudflare Queue bindings, Service Binding RPC (`LitestoneService`), and the daily canary Cron Trigger.
   - **Queue consumer (`src/worker/queue.ts`):** Validates incoming `{ jobId, characterId, mode }` messages with Zod and starts `ScrapeWorkflow` idempotently using `jobId` as the Workflow instance ID (`max_concurrency: 1`).
   - **Durable Workflow (`src/worker/workflow.ts`):** Scrapes profile, mounts, minions, and achievements as separate durable steps with `3s` / `10s` backoff retries on transient/throttled scrapes, immediate `NonRetryableError` on 404 or broken CSS, and a pluggable `ScrapeStorage` adapter (`NoopScrapeStorage` / `MemoryScrapeStorage` today, swappable for Drizzle D1 once the database schema is added).
   - **Daily 1-character canary (`src/worker/canary.ts`):** Runs once daily (`0 6 * * *`) against a single public canary character (`CANARY_CHARACTER_ID`, default `39761778`) to detect Lodestone CSS changes or new patch-day unmapped mounts/minions early. **Never re-polls user characters.**

## Fail-closed safety guarantees

If Lodestone changes its HTML/CSS markup or serves a throttled "HTTP 200 but truncated" page, `litestone` **never writes partial or corrupted data to the database**:

- Every parser asserts required structural DOM anchors (distinguishing e.g. a genuine empty `.parts__zero` page from a broken `.mount__list` selector) and validates parsed totals (`scrapedCount >= totalAchievements`, `parsedMounts >= Total`, `parsedMinions >= Total`).
- Any `SelectorMismatchError` or `IncompleteScrapeError` aborts the Workflow *before* `persist-result` runs — `characters` and `character_collections` remain untouched, and only `scrape_jobs` is marked `failed`.
- Before persisting, `CharacterScrapeResultSchema` (Zod) validates the entire payload and `mergeCollections()` enforces v1's monotonic `keepCollectedEntities` guard so collections never shrink (except clearing achievements when a character turns them private).

## Commands

```sh
cd litestone
npm install

npm run data:bootstrap   # Regenerate data/{mounts,minions}.json from local v1 dbs
npm run data:refresh     # Fetch fresh mounts/minions maps directly from FFXIV Collect API
npm run cf-typegen       # Regenerate worker-configuration.d.ts from wrangler.jsonc
npm run typecheck        # Strict TypeScript check
npm test                 # Run Vitest suite inside local workerd runtime (offline)
npm run dev:spike        # Run spike HTTP endpoint locally via wrangler dev
```

## Spike endpoint (`SPIKE_TOKEN`)

Production has **no public URL**. Only the temporary `--env spike` configuration enables `workers_dev: true` and exposes `GET /spike?id=<lodestoneId>&mode=full|basic` so you can verify Cloudflare egress IP acceptance, latency, and 128 MB RAM headroom against live Lodestone.

`SPIKE_TOKEN` is a temporary random bearer secret protecting that spike URL from bots/scanners (checked in constant time via SHA-256 + `crypto.subtle.timingSafeEqual`):

```sh
# 1. Set a random secret for the temporary spike environment
npx wrangler secret put SPIKE_TOKEN --env spike

# 2. Deploy the spike worker
npm run deploy:spike

# 3. Test heavy (32049987), average (39761778), and non-public (32842664) characters
curl -H "Authorization: Bearer <YOUR_SPIKE_TOKEN>" \
  "https://litestone-spike.<your-subdomain>.workers.dev/spike?id=39761778&mode=full"

# 4. Delete the temporary spike deployment once verification passes
npx wrangler delete --env spike
```

## Adding a new field or updating a selector

- **CSS selector changed on Lodestone:** Edit `data/selectors.json`, update the corresponding HTML fixture in `test/fixtures/`, and run `npm test`.
- **Scraping a new Lodestone field (e.g. Occult Crescent level or Title):**
  1. Add the selector to `data/selectors.json` and assert it in `test/parsers.test.ts`.
  2. Extract the field in the corresponding parser (`src/core/parsers/`) and add it to the Zod schema in `src/core/types.ts`.
  3. Add the matching column/mapping in D1 + `D1ScrapeStorage`.

---

## Temporary external dependencies and copied sources

While `litestone/` lives alongside v1 prior to moving into the `v2` branch, `litestone` has **zero runtime imports** outside `litestone/`. The following v1 repo files were referenced or copied during bootstrap and should be tracked when cutting over to `v2`:

| External file (outside `litestone/`) | How it is used | Target state in `v2` |
| --- | --- | --- |
| `frontend/src/assets/dbs/en/mounts.json` | Input to `npm run data:bootstrap` to generate `litestone/data/mounts.json` (356 mounts) | Replaced by a patch-day GitHub Action (`npm run data:refresh` / `xivapi/ffxiv-datamining`) |
| `frontend/src/assets/dbs/en/minions.json` | Input to `npm run data:bootstrap` to generate `litestone/data/minions.json` (584 minions) | Replaced by a patch-day GitHub Action (`npm run data:refresh` / `xivapi/ffxiv-datamining`) |
| `frontend/src/utilities/character.js` | Parity reference for job IDs `1–43` (`litestone/data/jobs.json`) and achievement `#789` (`playingSince`) | Self-contained in `litestone/data/jobs.json` & `src/core/parsers/achievements.ts` |
| `backend/models/gcrank/gcrank.go` | Parity reference for Grand Company rank IDs `1–19` & faction prefix stripping (`Storm`/`Flame`/`Serpent`) | Self-contained in `litestone/data/profile-lookups.json` & `src/core/lookups.ts` |
| `backend/handlers/characters.go` | Parity reference for `keepCollectedEntities` & `CharacterProfilePrivate` | Self-contained in `litestone/src/core/merge.ts` & `src/core/parsers/profile.ts` |

---

## Further tasks

### 1. Set up canary failure webhook alerting
The daily Cron canary (`0 6 * * *`) always writes structured JSON to Cloudflare Workers Logs & Traces. To receive proactive alerts when a selector breaks or a new patch adds unmapped mounts/minions:

1. Create a private Discord channel webhook (or compatible JSON webhook endpoint).
2. Store it as a Wrangler secret on the deployed `litestone` Worker:
   ```sh
   npx wrangler secret put CANARY_WEBHOOK_URL
   ```
3. (Optional) Adjust `CANARY_CHARACTER_ID` in `wrangler.jsonc` if you ever want to switch from `39761778`.

### 2. Add GitHub Actions CI for `litestone` (when moving to `v2`)
The Vitest suite runs 100% offline inside a local `workerd` runtime against saved golden HTML fixtures (no Cloudflare credentials or live Lodestone traffic required). Add `.github/workflows/litestone-ci.yaml`:

```yaml
name: Litestone CI

on:
  pull_request:
    paths:
      - "litestone/**"
  push:
    branches:
      - v2
      - main
    paths:
      - "litestone/**"

permissions:
  contents: read

jobs:
  litestone:
    name: Litestone
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: litestone
    steps:
      - name: Checkout
        uses: actions/checkout@v7

      - name: Setup Node
        uses: actions/setup-node@v7
        with:
          node-version-file: litestone/.nvmrc
          cache: npm
          cache-dependency-path: litestone/package-lock.json

      - name: Install packages
        run: npm ci

      - name: Generate Worker types
        run: npm run cf-typegen

      - name: Typecheck
        run: npm run typecheck

      - name: Test (workerd)
        run: npm test
```

### 3. Wire D1 persistence
Implement `D1ScrapeStorage` against `ScrapeStorage` (`src/worker/storage.ts`) using the v2 Drizzle D1 schema (`characters`, `character_collections`, `scrape_jobs`) and bind `DB` in `wrangler.jsonc` (followed by `npm run cf-typegen`).
