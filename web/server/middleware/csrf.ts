import { defineEventHandler, getHeader } from "h3";
import { apiError } from "../utils/validation";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export interface CsrfCheckInput {
  method: string;
  pathname: string;
  host: string | undefined;
  origin: string | undefined;
  referer: string | undefined;
  secFetchSite: string | undefined;
}

export interface CsrfCheckResult {
  allowed: boolean;
  reason?: string;
}

/**
 * Pure CSRF evaluator using Fetch Metadata (`Sec-Fetch-Site`) and `Origin` / `Referer` checks
 * for all mutating `/api/**` routes.
 */
export function evaluateCsrfHeaders(input: CsrfCheckInput): CsrfCheckResult {
  const method = input.method.toUpperCase();
  if (SAFE_METHODS.has(method)) {
    return { allowed: true };
  }

  if (!input.pathname.startsWith("/api/")) {
    return { allowed: true };
  }

  const secFetchSite = input.secFetchSite?.toLowerCase().trim();
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return { allowed: false, reason: `Blocked Sec-Fetch-Site: ${secFetchSite}` };
  }

  const expectedHost = input.host?.toLowerCase().trim();
  if (!expectedHost) {
    return { allowed: false, reason: "Missing Host header" };
  }

  const sourceHeader = input.origin || input.referer;
  if (sourceHeader) {
    let parsedHost: string;
    try {
      parsedHost = new URL(sourceHeader).host.toLowerCase();
    } catch {
      return { allowed: false, reason: "Malformed Origin/Referer header" };
    }
    if (parsedHost !== expectedHost) {
      return { allowed: false, reason: `Origin host mismatch: ${parsedHost} !== ${expectedHost}` };
    }
    return { allowed: true };
  }

  // Allow non-cross-site browser navigations only if Sec-Fetch-Site explicitly confirms same-origin
  if (secFetchSite === "same-origin") {
    return { allowed: true };
  }

  return { allowed: false, reason: "Missing Origin and Sec-Fetch-Site headers on state-changing request" };
}

export default defineEventHandler((event) => {
  const pathname = event.path.split("?")[0] ?? "/";
  const result = evaluateCsrfHeaders({
    method: event.method,
    pathname,
    host: getHeader(event, "host"),
    origin: getHeader(event, "origin"),
    referer: getHeader(event, "referer"),
    secFetchSite: getHeader(event, "sec-fetch-site"),
  });

  if (!result.allowed) {
    console.warn(
      JSON.stringify({
        event: "csrf_rejected",
        method: event.method,
        pathname,
        reason: result.reason,
      }),
    );
    throw apiError(403, "CSRF_FORBIDDEN", "Cross-site state-changing request blocked");
  }
});
