import { defineEventHandler, getResponseHeader, setHeader } from "h3";

/**
 * Ensures SSR HTML responses are never served stale from browser or edge caches,
 * so normal refreshes always receive fresh per-request CSP nonces and current
 * `/_nuxt/` asset hashes after a deploy (while static assets keep immutable caching).
 */
export default defineEventHandler((event) => {
  if (event.method !== "GET" && event.method !== "HEAD") return;

  const pathname = event.path.split("?")[0] ?? "/";
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/auth/") ||
    pathname.startsWith("/_nuxt/")
  ) {
    return;
  }

  if (!getResponseHeader(event, "cache-control")) {
    setHeader(event, "Cache-Control", "private, no-cache");
  }
});
