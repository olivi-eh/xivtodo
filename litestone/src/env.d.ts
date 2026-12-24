import type { D1Migration } from "@cloudflare/vitest-plugin";

// Augments Wrangler-generated Env (from `wrangler types`) with optional runtime secrets
// set via `wrangler secret put` so secrets are never committed to wrangler.jsonc.
declare global {
  namespace Cloudflare {
    interface Env {
      SPIKE_TOKEN?: string;
      CANARY_WEBHOOK_URL?: string;
      TEST_MIGRATIONS?: D1Migration[];
    }
  }

  interface Env {
    SPIKE_TOKEN?: string;
    CANARY_WEBHOOK_URL?: string;
    TEST_MIGRATIONS?: D1Migration[];
  }
}
