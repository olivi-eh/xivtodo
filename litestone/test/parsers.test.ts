import { describe, expect, it } from "vitest";
import { assembleAchievements, parseAchievementPageHtml } from "../src/core/parsers/achievements.js";
import { parseClassJobHtml } from "../src/core/parsers/class-job.js";
import { parseCollectionHtml } from "../src/core/parsers/collections.js";
import { parseProfileHtml } from "../src/core/parsers/profile.js";
import { IncompleteScrapeError, SelectorMismatchError } from "../src/core/types.js";
import achievementsPage1Html from "./fixtures/achievements-page1.html?raw";
import achievementsPrivateHtml from "./fixtures/achievements-private.html?raw";
import classJobPublicHtml from "./fixtures/class-job-public.html?raw";
import minionsMobileHtml from "./fixtures/minions-mobile.html?raw";
import mountsMobileHtml from "./fixtures/mounts-mobile.html?raw";
import profilePublicHtml from "./fixtures/profile-public.html?raw";

describe("parseProfileHtml", () => {
  it("parses a real public Lodestone character profile and all job levels", () => {
    const { profile, jobLevels } = parseProfileHtml(39761778, profilePublicHtml);

    expect(profile).toMatchObject({
      lodestoneId: 39761778,
      name: "Jefferson Keycats",
      world: "Brynhildr",
      dc: "Crystal",
      profilePublic: true,
      raceId: 4, // Miqo'te
      tribeId: 7, // Seeker of the Sun
      gender: 1, // ♂
      nameday: "19th Sun of the 5th Astral Moon",
      guardianId: 12, // Althyk, the Keeper
      townId: 3, // Ul'dah
      grandCompanyId: 1, // Maelstrom
      grandCompanyRankId: 11, // Storm Captain
      freeCompanyId: "9228157111458888135",
      freeCompanyName: "Empyrean",
      bio: "",
    });
    expect(profile.avatar).toMatch(/^https:\/\/img2\.finalfantasyxiv\.com\//);
    expect(profile.portrait).toMatch(/^https:\/\/img2\.finalfantasyxiv\.com\//);

    // 33 leveled jobs (Beastmaster is '-')
    expect(Object.keys(jobLevels).length).toBe(33);
    expect(jobLevels["19"]).toBe(73); // Paladin
    expect(jobLevels["37"]).toBe(100); // Gunbreaker
    expect(jobLevels["43"]).toBeUndefined(); // Beastmaster '-'
  });

  it("preserves non-empty bio text for claim-code verification", () => {
    const withClaim = profilePublicHtml.replace(
      '<div class="character__selfintroduction">-</div>',
      '<div class="character__selfintroduction">Hello! xivtodo-claim-abc123</div>',
    );
    const { profile } = parseProfileHtml(39761778, withClaim);
    expect(profile.bio).toBe("Hello! xivtodo-claim-abc123");
  });

  it("handles a private profile cleanly by clearing guardian, town, and jobLevels", () => {
    const privateProfileHtml = profilePublicHtml.replace(/character__class_icon/g, "character__class_icon_hidden");
    const { profile, jobLevels } = parseProfileHtml(39761778, privateProfileHtml);

    expect(profile.profilePublic).toBe(false);
    expect(profile.guardianId).toBeNull();
    expect(profile.townId).toBeNull();
    expect(jobLevels).toEqual({});
  });

  it("throws IncompleteScrapeError on truncated 200 HTML missing character name", () => {
    expect(() => parseProfileHtml(39761778, "<html><body><div>throttled</div></body></html>")).toThrow(
      IncompleteScrapeError,
    );
  });

  it("fails closed with SelectorMismatchError when required world/DC markup breaks", () => {
    const brokenHtml = profilePublicHtml.replace("Brynhildr [Crystal]", "UnexpectedFormat");
    expect(() => parseProfileHtml(39761778, brokenHtml)).toThrow(SelectorMismatchError);
  });
});

describe("parseClassJobHtml", () => {
  it("parses Eureka, Bozja, and Occult Crescent levels from real /class_job/ HTML", () => {
    const levels = parseClassJobHtml(classJobPublicHtml);
    expect(levels).toEqual({
      eureka: 38,
      bozja: 25,
      occultCrescent: 15,
    });
  });

  it("returns an empty object when a character has not unlocked any exploratory zones", () => {
    const withoutExploratory = classJobPublicHtml.replaceAll("character__job__list", "character__job__list_removed");
    expect(parseClassJobHtml(withoutExploratory)).toEqual({});
  });

  it("throws IncompleteScrapeError on truncated 200 HTML missing character name", () => {
    expect(() => parseClassJobHtml("<html><body><div>throttled</div></body></html>")).toThrow(
      IncompleteScrapeError,
    );
  });

  it("fails closed with SelectorMismatchError when standard class/job list markup is missing", () => {
    const broken = `<p class="frame__chara__name">Test</p><div>no job list</div>`;
    expect(() => parseClassJobHtml(broken)).toThrow(SelectorMismatchError);
  });
});

describe("parseAchievementPageHtml & assembleAchievements", () => {
  it("parses a real Lodestone achievement page with numeric IDs and ldst_strftime timestamps", () => {
    const page = parseAchievementPageHtml(achievementsPage1Html, 200, true);

    expect(page.private).toBe(false);
    expect(page.totalAchievements).toBe(1221);
    expect(page.totalAchievementPoints).toBe(10270);
    expect(page.totalPages).toBe(25);
    expect(page.entries).toHaveLength(50);
    expect(page.entries[0]).toEqual({ id: "3977", timestamp: 1787970327 });
  });

  it("detects private achievements on HTTP 403", () => {
    const page = parseAchievementPageHtml(achievementsPrivateHtml, 403, true);
    const assembled = assembleAchievements(page, []);

    expect(assembled).toEqual({
      private: true,
      totalAchievements: 0,
      totalAchievementPoints: 0,
      achievements: {},
      playingSince: null,
    });
  });

  it("enforces completeness invariant and derives playingSince from achievement #789", () => {
    const firstPage = {
      private: false,
      totalAchievements: 2,
      totalAchievementPoints: 20,
      totalPages: 1,
      entries: [
        { id: "789", timestamp: 1600000000 },
        { id: "1001", timestamp: 1650000000 },
      ],
    };

    const full = assembleAchievements(firstPage, firstPage.entries);
    expect(full.playingSince).toBe(1600000000);
    expect(full.achievements).toEqual({ "789": 1600000000, "1001": 1650000000 });

    // Truncated scrape (1 of 2) must throw IncompleteScrapeError
    expect(() => assembleAchievements(firstPage, [firstPage.entries[0]!])).toThrow(IncompleteScrapeError);
  });

  it("throws IncompleteScrapeError on truncated 200 achievement HTML", () => {
    expect(() => parseAchievementPageHtml("<html><body></body></html>", 200, true)).toThrow(IncompleteScrapeError);
  });
});

describe("parseCollectionHtml (mounts & minions)", () => {
  it("parses real mobile mounts HTML with 0 unmapped names", () => {
    const result = parseCollectionHtml("mounts", mountsMobileHtml);
    expect(result.ids).toHaveLength(49);
    expect(result.unmappedNames).toEqual([]);
  });

  it("parses real mobile minions HTML with 0 unmapped names", () => {
    const result = parseCollectionHtml("minions", minionsMobileHtml);
    expect(result.ids).toHaveLength(181);
    expect(result.unmappedNames).toEqual([]);
  });

  it("tracks brand-new patch mounts in unmappedNames without crashing", () => {
    const html = `
      <div class="minion__sort__total">Total: 2</div>
      <ul class="mount__list">
        <li class="mount__list__item"><p class="mount__name">Company Chocobo</p></li>
        <li class="mount__list__item"><p class="mount__name">Brand New Patch 8.0 Mount</p></li>
      </ul>
    `;
    const result = parseCollectionHtml("mounts", html);
    expect(result.ids).toEqual([1]); // Company Chocobo
    expect(result.unmappedNames).toEqual(["Brand New Patch 8.0 Mount"]);
  });

  it("accepts a genuine empty collection with .parts__zero", () => {
    const html = `<p class="parts__zero">No mounts obtained.</p>`;
    expect(parseCollectionHtml("mounts", html)).toEqual({ ids: [], unmappedNames: [] });
  });

  it("fails closed with SelectorMismatchError when container and emptyMarker are both missing", () => {
    expect(() => parseCollectionHtml("mounts", "<html><body><div>changed css</div></body></html>")).toThrow(
      SelectorMismatchError,
    );
  });

  it("throws IncompleteScrapeError when parsed count is less than Total header", () => {
    const html = `
      <div class="minion__sort__total">Total: 5</div>
      <ul class="mount__list">
        <li class="mount__list__item"><p class="mount__name">Company Chocobo</p></li>
      </ul>
    `;
    expect(() => parseCollectionHtml("mounts", html)).toThrow(IncompleteScrapeError);
  });
});
