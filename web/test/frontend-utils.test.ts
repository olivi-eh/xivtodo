import { describe, expect, it } from "vitest";
import countdownsJson from "../shared/data/countdowns.json";
import { SITE_NEWS } from "../shared/data/news";
import { CountdownsFileSchema } from "../shared/schemas/countdowns";
import {
  getLodestoneAccountSettingsUrl,
  getLodestoneBaseUrl,
  getLodestoneCharacterUrl,
  parseLodestoneCharacterId,
} from "../shared/utils/lodestone";
import {
  formatRelativeTime,
  getEorzeaTime,
  getEventStatus,
  getHoursAndMinutesRemaining,
  getTimeOfDayPeriod,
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

  it("maps local hours to time-of-day greeting periods across all boundaries", () => {
    expect(getTimeOfDayPeriod(new Date(2026, 0, 1, 5, 0))).toBe("morning");
    expect(getTimeOfDayPeriod(new Date(2026, 0, 1, 11, 59))).toBe("morning");
    expect(getTimeOfDayPeriod(new Date(2026, 0, 1, 12, 0))).toBe("afternoon");
    expect(getTimeOfDayPeriod(new Date(2026, 0, 1, 16, 59))).toBe("afternoon");
    expect(getTimeOfDayPeriod(new Date(2026, 0, 1, 17, 0))).toBe("evening");
    expect(getTimeOfDayPeriod(new Date(2026, 0, 1, 21, 59))).toBe("evening");
    expect(getTimeOfDayPeriod(new Date(2026, 0, 1, 22, 0))).toBe("lateNight");
    expect(getTimeOfDayPeriod(new Date(2026, 0, 1, 4, 59))).toBe("lateNight");
  });

  it("computes deterministic zero-padded Eorzea Time", () => {
    expect(getEorzeaTime(0)).toEqual({ hours: 0, minutes: 0, formatted: "00:00" });
    // Half an Eorzean day (35 real minutes = 2,100,000 ms) is 12:00 ET
    expect(getEorzeaTime(35 * 60 * 1000)).toEqual({ hours: 12, minutes: 0, formatted: "12:00" });
    // Full Eorzean day (70 real minutes) wraps cleanly back to 00:00 ET
    expect(getEorzeaTime(70 * 60 * 1000)).toEqual({ hours: 0, minutes: 0, formatted: "00:00" });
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

  it("has valid maintenance and countdown timestamps, IDs, types, and URLs", () => {
    expect(() => CountdownsFileSchema.parse(countdownsJson)).not.toThrow();

    const validTypes = new Set(["event", "keynote", "patch"]);
    const expectUnixSeconds = (value: number) => {
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThan(1_000_000_000);
      expect(value).toBeLessThan(100_000_000_000);
    };

    expectUnixSeconds(SITE_NEWS.maintenance.start);
    expectUnixSeconds(SITE_NEWS.maintenance.end);
    expect(SITE_NEWS.maintenance.end).toBeGreaterThan(SITE_NEWS.maintenance.start);

    expect(Number.isInteger(SITE_NEWS.latestCountdownID)).toBe(true);
    expect(SITE_NEWS.latestCountdownID).toBeGreaterThan(0);

    const countdownIds = SITE_NEWS.countdowns.map((item) => item.id);
    expect(new Set(countdownIds).size).toBe(countdownIds.length);

    for (const item of SITE_NEWS.countdowns) {
      expect(item.id.trim().length).toBeGreaterThan(0);
      expect(item.title.trim().length).toBeGreaterThan(0);
      expect(validTypes.has(item.type)).toBe(true);

      if (item.start !== undefined) {
        expectUnixSeconds(item.start);
      }
      if (item.end !== undefined) {
        expectUnixSeconds(item.end);
      }
      if (item.start !== undefined && item.end !== undefined) {
        expect(item.end).toBeGreaterThan(item.start);
      }
      if (item.url !== undefined) {
        expect(item.url).toMatch(/^https:\/\//);
      }
    }
  });
});
