// Augments Wrangler-generated Env (from `wrangler types`) with optional runtime secrets
// set via `wrangler secret put` so secrets are never committed to wrangler.jsonc.
interface Env {
  SPIKE_TOKEN?: string;
  CANARY_WEBHOOK_URL?: string;
}
