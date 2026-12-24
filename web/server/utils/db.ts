import { createDb, type Database } from "@xivtodo/db";
import { createError, type H3Event } from "h3";
import type { AppCloudflareEnv } from "../types/cloudflare";

export function getCloudflareEnv(event: H3Event): AppCloudflareEnv {
  const cfEnv = event.context.cloudflare?.env;
  if (!cfEnv) {
    throw createError({
      statusCode: 503,
      statusMessage: "Service Unavailable",
      data: { code: "CLOUDFLARE_ENV_MISSING" },
    });
  }
  return cfEnv;
}

export function useDb(event: H3Event): Database {
  const cfEnv = getCloudflareEnv(event);
  if (!cfEnv.DB) {
    throw createError({
      statusCode: 503,
      statusMessage: "Service Unavailable",
      data: { code: "DB_BINDING_MISSING" },
    });
  }
  return createDb(cfEnv.DB);
}
