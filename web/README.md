# XIV ToDo web

Full-stack [Nuxt 4](https://nuxt.com/) and [Nuxt UI v4](https://ui.nuxt.com/) web application deployed to **Cloudflare Workers** with Workers Static Assets via Nitro's `cloudflare_module` preset.

## Requirements

- Node.js 26+ (pinned in `.nvmrc`)
- `npm`
- Authenticated Cloudflare account (for staging deployment via Wrangler)

## Commands

Run from `web/`:

```sh
npm install           # Install dependencies and run nuxt prepare
npm run dev           # Start Nuxt dev server with local Cloudflare bindings
npm run cf-typegen    # Generate worker-configuration.d.ts from wrangler.jsonc
npm run typecheck     # Run strict Nuxt + Vue TypeScript checks
npm run build         # Build for Cloudflare Workers (.output/)
npm run preview       # Build and run locally in workerd via wrangler dev (--env staging)
npm run deploy:staging # Build and deploy to staging.xivtodo.com
```

## Architecture notes

- **Runtime:** Nitro `cloudflare_module` preset outputting `.output/server/index.mjs` and `.output/public` (Workers Static Assets). Local binding emulation in `nuxt dev` is handled natively by Nitro without `nitro-cloudflare-dev`.
- **Security and privacy:** `nuxt-security` provides per-request CSP nonces for SSR routes and build-time script hashes for prerendered routes. Fonts are self-hosted via `@nuxt/fonts`, and icons are bundled locally via `@nuxt/icon` so no third-party font or icon CDNs are contacted.
- **Observability:** Workers Logs and Traces are enabled in `wrangler.jsonc`.
