import { defineEventHandler, setHeader } from "h3";

export function shouldNoIndex(appEnv?: string): boolean {
  return appEnv !== "production";
}

export function resolveAppEnv(event: Parameters<Parameters<typeof defineEventHandler>[0]>[0]): string | undefined {
  const cfEnv = event.context.cloudflare?.env as { APP_ENV?: string } | undefined;
  return cfEnv?.APP_ENV ?? process.env.APP_ENV;
}

/**
 * Adds `X-Robots-Tag: noindex, nofollow` on non-production environments (such as
 * `staging.xivtodo.com`) so crawlers never index staging pages.
 */
export default defineEventHandler((event) => {
  if (shouldNoIndex(resolveAppEnv(event))) {
    setHeader(event, "X-Robots-Tag", "noindex, nofollow");
  }
});
