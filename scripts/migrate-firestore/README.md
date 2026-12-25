# Firestore to D1 migration tooling

Streaming, idempotent migration pipeline converting XIV ToDo v1 Firestore `users/*` documents into v2's normalized Cloudflare D1 schema (`@xivtodo/db`).

## Modes

- **User-data-only (default):** Migrates `users`, `oauth_accounts`, `user_characters` (including manual `encounter_ids`), `checklist_items`, and lightweight `characters` stubs (`name`, `world`, `dc`, `avatar`, `last_scraped_at = NULL`, inserted with `ON CONFLICT DO NOTHING` so existing v2 scrapes are never overwritten). Returning users auto-scrape fresh Lodestone data on first visit.
- **Full (`--include-collections`):** Also migrates full Lodestone profiles and unioned `character_collections` (mounts, minions, achievements).

## Safety guarantees

- **Read-only on v1:** Never writes to Firestore or touches `https://xivtodo.com`.
- **Idempotent:** Uses deterministic UUIDv5 IDs (`users.id`, `checklist_items.id`) and `ON CONFLICT` upserts, so re-running any batch or the entire import produces the exact same D1 state without duplicates.
- **Preserves v2 opt-in flags:** On conflict with existing `characters` rows, `is_public` and `verified_owner_user_id` are preserved untouched.
- **D1-safe chunking:** Every generated SQL statement is bounded to `<= 80 KB` (under D1's 100 KB limit) and grouped into `<= 500 KB` `.sql` files in strict foreign-key order (`01-users` → `02-characters` → `03-user-characters` → `04-checklist-items`).
- **Resumable staging apply:** Tracks completed files in `<out-dir>/.applied-staging.json`.

## Staging dry run procedure

### 1. Take a Firestore backup first (recommended)

```sh
CLOUDSDK_PYTHON=$(which python3) gcloud firestore export gs://<your-backup-bucket>/xivtodo-snapshot-$(date +%Y%m%d) \
  --project=xiv-todo
```

### 2. Stream a read-only NDJSON snapshot locally

Authenticate with Application Default Credentials (read access to `xiv-todo` Firestore):

```sh
CLOUDSDK_PYTHON=$(which python3) gcloud auth application-default login
```

Export a small sample first (e.g. `--limit 200`) or the full collection (omit `--limit`):

```sh
cd backend
go run ./cmd/export-users --out /tmp/xivtodo-users.ndjson --limit 200
```

### 3. Dry run and inspect the report

```sh
npx tsx scripts/migrate-firestore/cli.ts \
  --input /tmp/xivtodo-users.ndjson \
  --dry-run
```

Verify user counts, deduplicated character counts, skipped docs, and estimated collection JSON size.

### 4. Generate chunked SQL and apply to `xivtodo-staging`

```sh
npx tsx scripts/migrate-firestore/cli.ts \
  --input /tmp/xivtodo-users.ndjson \
  --out-dir /tmp/xivtodo-d1-sql \
  --apply-staging
```

Clean up `/tmp/xivtodo-users.ndjson` and `/tmp/xivtodo-d1-sql` once staging verification is complete.
