# XIV ToDo web

Full-stack [Nuxt 4](https://nuxt.com/) and [Nuxt UI v4](https://ui.nuxt.com/) web application deployed to **Cloudflare Workers** with Workers Static Assets via Nitro's `cloudflare_module` preset.

## Requirements

- Node.js 26+ (pinned in `.nvmrc`)
- `npm` (managed via the root workspace `package.json`)
- Authenticated Cloudflare account (for staging deployment via Wrangler)

## Local setup

1. Install workspace dependencies from the repository root:
   ```sh
   npm install
   ```
2. Copy `web/.dev.vars.example` to `web/.dev.vars` and fill in `NUXT_SESSION_PASSWORD` (32+ chars) and OAuth credentials (Discord required; GitHub optional).
3. *(Optional, maintainers with access)* Clone the private Font Awesome Pro SVG repository into `web/vendor/fontawesome/`:
   ```sh
   gh repo clone olivi-eh/fa-pro web/vendor/fontawesome
   ```
   Without it, Nuxt automatically falls back to `@fortawesome/fontawesome-free` for solid and brand icons (Pro light icons render blank).
4. Apply the shared D1 migrations locally from `web/`:
   ```sh
   npm run db:migrate:local
   ```

## Commands

Run from `web/` (or from the repository root with `--workspace=web`):

```sh
npm run dev              # Start Nuxt dev server with local Cloudflare bindings
npm run cf-typegen       # Regenerate worker-configuration.d.ts from wrangler.jsonc
npm run db:migrate:local # Apply @xivtodo/db migrations to local Wrangler D1
npm run db:migrate:staging # Apply @xivtodo/db migrations to remote xivtodo-staging D1
npm run lint             # Run ESLint checks
npm run typecheck        # Run strict Nuxt + Vue TypeScript checks
npm run test             # Run Vitest unit and D1 workerd integration tests
npm run build            # Build for Cloudflare Workers (.output/)
npm run preview          # Build and run locally in workerd via wrangler dev (--env staging)
npm run test:e2e         # Run Playwright smoke tests against a running local server
npm run deploy:staging   # Build and deploy to staging.xivtodo.com
```

## Architecture notes

- **Runtime:** Nitro `cloudflare_module` preset outputting `.output/server/index.mjs` and `.output/public` (Workers Static Assets). Local binding emulation in `nuxt dev` is handled natively by Nitro.
- **Database:** Shared Drizzle ORM schema and SQLite migrations live in `@xivtodo/db` (`packages/db/`), used by both `web/` and `litestone/` over native D1 bindings.
- **Auth and sessions:** `nuxt-auth-utils` handles Discord and GitHub OAuth with account linking (`oauth_accounts`, schema ready for Google later) and sealed `httpOnly` cookies storing an opaque session token backed by hashed rows in D1 `sessions` with 90-day rolling expiry and per-device/global revocation.
- **Security and privacy:** `nuxt-security` provides per-request CSP nonces for SSR routes and build-time script hashes for prerendered routes, paired with stateless `Origin`/`Sec-Fetch-Site` CSRF validation and Cloudflare Workers Rate Limiting bindings. Fonts are self-hosted via `@nuxt/fonts`, and Font Awesome 7.1 SVGs (`fa-solid`, `fa-light`, `fa-brands`) are tree-shaken and bundled locally via `@nuxt/icon`.
- **Countdowns and site news:** Maintenance windows and patch/event countdowns live in `web/shared/data/countdowns.json` (hydrated by `web/shared/data/news.ts` and updated daily via GitHub Actions). See [docs/countdowns.md](docs/countdowns.md) for the schema, automation workflow, and timestamp conventions.
- **Observability:** Workers Logs and Traces are enabled in `wrangler.jsonc`.
