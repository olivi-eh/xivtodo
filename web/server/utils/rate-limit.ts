import { createError, getHeader, type H3Event } from "h3";
import { getCloudflareEnv } from "./db";

export type RateLimiterBindingName =
  | "SCRAPE_RATE_LIMITER"
  | "AUTH_RATE_LIMITER"
  | "API_WRITE_RATE_LIMITER";

export function getClientIp(event: H3Event): string {
  return (
    getHeader(event, "cf-connecting-ip") ||
    getHeader(event, "x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

/**
 * Enforces a Cloudflare Workers Rate Limiting binding.
 * Throws HTTP 429 with structured error code when the limit is exceeded.
 */
export async function enforceRateLimit(
  event: H3Event,
  bindingName: RateLimiterBindingName,
  key: string,
): Promise<void> {
  const cfEnv = getCloudflareEnv(event);
  const limiter = cfEnv[bindingName];
  if (!limiter) {
    return;
  }

  const outcome = await limiter.limit({ key });
  if (!outcome.success) {
    console.warn(
      JSON.stringify({
        event: "rate_limit_exceeded",
        limiter: bindingName,
        key,
        path: event.path,
      }),
    );
    throw createError({
      statusCode: 429,
      statusMessage: "Too Many Requests",
      data: {
        code: "RATE_LIMITED",
        message: "Too many requests. Please try again shortly.",
      },
    });
  }
}
