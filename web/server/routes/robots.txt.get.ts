import { defineEventHandler, setHeader } from "h3";
import { resolveAppEnv } from "../middleware/robots";

export function buildRobotsTxt(appEnv?: string): string {
  if (appEnv === "production") {
    return "User-agent: *\nAllow: /\n";
  }
  return "User-agent: *\nDisallow: /\n";
}

export default defineEventHandler((event) => {
  setHeader(event, "Content-Type", "text/plain; charset=utf-8");
  setHeader(event, "Cache-Control", "public, max-age=3600");
  return buildRobotsTxt(resolveAppEnv(event));
});
