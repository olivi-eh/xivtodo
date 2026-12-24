import { describe, expect, it } from "vitest";
import { SITE_NEWS } from "../shared/data/news";
import {
  getLodestoneAccountSettingsUrl,
  getLodestoneBaseUrl,
  getLodestoneCharacterUrl,
  parseLodestoneCharacterId,
} from "../shared/utils/lodestone";
import {
  formatRelativeTime,
  getEventStatus,
  getHoursAndMinutesRemaining,
} from "../shared/utils/time";

describe("Lodestone URL utilities", () => {
  it("resolves regional Lodestone base URLs from UI locales", () => {
    expect(getLodestoneBaseUrl("en")).toBe("https://na.finalfantasyxiv.com/lodestone/");
    expect(getLodestoneBaseUrl("en-US")).toBe("https://na.finalfantasyxiv.com/lodestone/");
    expect(getLodestoneBaseUrl("fr")).toBe("https://fr.finalfantasyxiv.com/lodestone/");
    expect(getLodestoneBaseUrl("de")).toBe("https://de.finalfantasyxiv.com/lodestone/");
    expect(getLodestoneBaseUrl("ja")).toBe("https://jp.finalfantasyxiv.com/lodestone/");
    expect(getLodestoneCharacterUrl(39761778, "fr")).toBe(
      "https://fr.finalfantasyxiv.com/lodestone/character/39761778/",
    );
    expect(getLodestoneAccountSettingsUrl("ja")).toBe(
      "https://jp.finalfantasyxiv.com/lodestone/my/setting/account/",
    );
  });

  it("parses raw numeric IDs and regional Lodestone profile URLs", () => {
    expect(parseLodestoneCharacterId("39761778")).toBe(39761778);
    expect(parseLodestoneCharacterId("  32049987  ")).toBe(32049987);
    expect(
      parseLodestoneCharacterId("https://na.finalfantasyxiv.com/lodestone/character/39761778/"),
    ).toBe(39761778);
    expect(
      parseLodestoneCharacterId("https://eu.finalfantasyxiv.com/lodestone/character/39761778/achievement/"),
    ).toBe(39761778);
    expect(
      parseLodestoneCharacterId("jp.finalfantasyxiv.com/lodestone/character/12345?foo=bar"),
    ).toBe(12345);
  });

  it("rejects invalid hosts, non-character paths, and out-of-range IDs", () => {
    expect(parseLodestoneCharacterId("")).toBeNull();
    expect(parseLodestoneCharacterId("abc")).toBeNull();
    expect(parseLodestoneCharacterId("0")).toBeNull();
    expect(parseLodestoneCharacterId("9999999999999")).toBeNull();
    expect(parseLodestoneCharacterId("https://example.com/lodestone/character/12345/")).toBeNull();
    expect(parseLodestoneCharacterId("https://na.finalfantasyxiv.com/lodestone/news/")).toBeNull();
  });
});

describe("Time and event status utilities", () => {
  it("computes event status accurately across lifecycle boundaries", () => {
    expect(getEventStatus({ start: 2000, end: 3000 }, 1500)).toBe("upcoming");
    expect(getEventStatus({ start: 2000, end: 3000 }, 2500)).toBe("active");
    expect(getEventStatus({ start: 2000, end: 3000 }, 3500)).toBe("ended");
    expect(getEventStatus({ start: 2000 }, 2500)).toBe("ongoing");
  });

  it("computes hours and minutes remaining without negative values", () => {
    expect(getHoursAndMinutesRemaining(10_000, 10_000 - 95 * 60)).toEqual({
      hours: 1,
      minutes: 35,
    });
    expect(getHoursAndMinutesRemaining(10_000, 11_000)).toEqual({
      hours: 0,
      minutes: 0,
    });
  });

  it("formats past and future relative timestamps without returning empty strings", () => {
    expect(formatRelativeTime(10_000 + 3 * 3600, "en", 10_000)).toMatch(/3 hours/);
    expect(formatRelativeTime(10_000 - 45, "en", 10_000)).toMatch(/45 seconds ago/);
    expect(formatRelativeTime(10_000 + 5 * 86400, "fr", 10_000).length).toBeGreaterThan(0);
  });
});

describe("Site news data integrity", () => {
  it("has unique descending news IDs matching latestID and non-empty segments", () => {
    const ids = SITE_NEWS.news.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids[0]).toBe(SITE_NEWS.latestID);
    for (const entry of SITE_NEWS.news) {
      expect(entry.segments.length).toBeGreaterThan(0);
    }
  });
});
