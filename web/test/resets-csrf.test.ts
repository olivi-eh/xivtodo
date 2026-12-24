import { describe, expect, it } from "vitest";
import { evaluateCsrfHeaders } from "../server/middleware/csrf";
import { shouldNoIndex } from "../server/middleware/robots";
import { buildRobotsTxt } from "../server/routes/robots.txt.get";
import { parseDeviceLabel } from "../server/utils/crypto";
import { PutChecklistSchema } from "../shared/schemas/checklist";
import { PatchSettingsSchema } from "../shared/schemas/settings";
import {
  getLastDailyReset,
  getLastWeeklyReset,
  getNextDailyReset,
  getNextWeeklyReset,
  isChecklistItemCompleted,
} from "../shared/utils/resets";

describe("FFXIV UTC reset schedule", () => {
  it("computes daily 15:00 UTC reset boundaries accurately", () => {
    // 2026-12-24 14:59:59 UTC -> before today's 15:00 UTC reset
    const beforeReset = Math.floor(Date.UTC(2026, 11, 24, 14, 59, 59) / 1000);
    expect(getLastDailyReset(beforeReset)).toBe(Math.floor(Date.UTC(2026, 11, 23, 15, 0, 0) / 1000));
    expect(getNextDailyReset(beforeReset)).toBe(Math.floor(Date.UTC(2026, 11, 24, 15, 0, 0) / 1000));

    // 2026-12-24 15:00:00 UTC -> exact reset moment
    const atReset = Math.floor(Date.UTC(2026, 11, 24, 15, 0, 0) / 1000);
    expect(getLastDailyReset(atReset)).toBe(atReset);
    expect(getNextDailyReset(atReset)).toBe(Math.floor(Date.UTC(2026, 11, 25, 15, 0, 0) / 1000));
  });

  it("computes weekly Tuesday 08:00 UTC reset boundaries accurately", () => {
    // Tuesday 2026-12-22 07:59:59 UTC -> still belongs to previous week (Dec 15)
    const tuesdayMorningBefore = Math.floor(Date.UTC(2026, 11, 22, 7, 59, 59) / 1000);
    expect(getLastWeeklyReset(tuesdayMorningBefore)).toBe(
      Math.floor(Date.UTC(2026, 11, 15, 8, 0, 0) / 1000),
    );
    expect(getNextWeeklyReset(tuesdayMorningBefore)).toBe(
      Math.floor(Date.UTC(2026, 11, 22, 8, 0, 0) / 1000),
    );

    // Thursday 2026-12-24 18:00:00 UTC -> belongs to Dec 22 week
    const thursday = Math.floor(Date.UTC(2026, 11, 24, 18, 0, 0) / 1000);
    expect(getLastWeeklyReset(thursday)).toBe(Math.floor(Date.UTC(2026, 11, 22, 8, 0, 0) / 1000));
    expect(getNextWeeklyReset(thursday)).toBe(Math.floor(Date.UTC(2026, 11, 29, 8, 0, 0) / 1000));
  });

  it("evaluates completion for daily, weekly, and adhoc checklist items", () => {
    const now = Math.floor(Date.UTC(2026, 11, 24, 16, 0, 0) / 1000);
    const yesterdayAfterReset = Math.floor(Date.UTC(2026, 11, 23, 16, 0, 0) / 1000);
    const todayAfterReset = Math.floor(Date.UTC(2026, 11, 24, 15, 5, 0) / 1000);

    expect(isChecklistItemCompleted("daily", yesterdayAfterReset, now)).toBe(false);
    expect(isChecklistItemCompleted("daily", todayAfterReset, now)).toBe(true);
    expect(isChecklistItemCompleted("weekly", yesterdayAfterReset, now)).toBe(true);
    expect(isChecklistItemCompleted("adhoc", 1, now)).toBe(true);
    expect(isChecklistItemCompleted("adhoc", null, now)).toBe(false);
  });
});

describe("CSRF header evaluation", () => {
  it("allows safe methods and non-API routes", () => {
    expect(
      evaluateCsrfHeaders({
        method: "GET",
        pathname: "/api/me",
        host: "staging.xivtodo.com",
        origin: "https://evil.example",
        referer: undefined,
        secFetchSite: "cross-site",
      }).allowed,
    ).toBe(true);
  });

  it("blocks cross-site mutations and origin mismatches", () => {
    expect(
      evaluateCsrfHeaders({
        method: "POST",
        pathname: "/api/characters",
        host: "staging.xivtodo.com",
        origin: "https://evil.example",
        referer: undefined,
        secFetchSite: "cross-site",
      }).allowed,
    ).toBe(false);

    expect(
      evaluateCsrfHeaders({
        method: "PATCH",
        pathname: "/api/settings",
        host: "staging.xivtodo.com",
        origin: "https://other.xivtodo.com",
        referer: undefined,
        secFetchSite: "same-site",
      }).allowed,
    ).toBe(false);

    expect(
      evaluateCsrfHeaders({
        method: "DELETE",
        pathname: "/api/characters/123",
        host: "staging.xivtodo.com",
        origin: undefined,
        referer: undefined,
        secFetchSite: undefined,
      }).allowed,
    ).toBe(false);
  });

  it("allows same-origin API mutations", () => {
    expect(
      evaluateCsrfHeaders({
        method: "PATCH",
        pathname: "/api/settings",
        host: "staging.xivtodo.com",
        origin: "https://staging.xivtodo.com",
        referer: undefined,
        secFetchSite: "same-origin",
      }).allowed,
    ).toBe(true);
  });
});

describe("Shared Zod schemas & device label parser", () => {
  it("rejects unknown fields (such as claimCode) on settings patch", () => {
    expect(PatchSettingsSchema.safeParse({ spoilersOption: 1 }).success).toBe(true);
    expect(PatchSettingsSchema.safeParse({ claimCode: "hacked" }).success).toBe(false);
    expect(PatchSettingsSchema.safeParse({ spoilersOption: 5 }).success).toBe(false);
  });

  it("enforces checklist item caps", () => {
    const tooMany = Array.from({ length: 101 }, (_, i) => ({
      kind: "daily" as const,
      itemKey: `k_${i}`,
      customLabel: null,
      position: i,
      hidden: false,
      lastCompletedAt: null,
    }));
    expect(PutChecklistSchema.safeParse({ items: tooMany }).success).toBe(false);
  });

  it("parses concise device labels from User-Agent", () => {
    expect(
      parseDeviceLabel(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
      ),
    ).toBe("Chrome on macOS");
    expect(parseDeviceLabel(undefined)).toBe("Unknown device");
  });
});

describe("Staging crawl protection", () => {
  it("disallows indexing and crawling outside production", () => {
    expect(shouldNoIndex("staging")).toBe(true);
    expect(shouldNoIndex("development")).toBe(true);
    expect(shouldNoIndex(undefined)).toBe(true);
    expect(shouldNoIndex("production")).toBe(false);

    expect(buildRobotsTxt("staging")).toBe("User-agent: *\nDisallow: /\n");
    expect(buildRobotsTxt(undefined)).toBe("User-agent: *\nDisallow: /\n");
    expect(buildRobotsTxt("production")).toBe("User-agent: *\nAllow: /\n");
  });
});
