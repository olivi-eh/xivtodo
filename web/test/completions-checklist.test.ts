import { describe, expect, it } from "vitest";
import type { DutyEntry } from "../shared/data/catalog";
import { DEFAULT_DAILY_CHECKLIST, DEFAULT_WEEKLY_CHECKLIST } from "../shared/data/checklists";
import {
  JOB_ROLE_GROUPS,
  RACES,
  TRIBES,
  resolveGenderedName,
  resolveJobSlotState,
} from "../shared/data/profile-lookups";
import {
  countHiddenChecklistItems,
  formatResetCountdown,
  mergeChecklistWithDefaults,
} from "../shared/utils/checklist";
import {
  computeDutyProgress,
  isDutyBlurred,
  isEncounterCleared,
  resolveDutyStatus,
  shouldShowPatchBadge,
} from "../shared/utils/completions";
import { getLastDailyReset } from "../shared/utils/resets";

describe("Encounter completion & spoiler logic", () => {
  it("returns -1 when achievements are private or empty", () => {
    const duty: DutyEntry = { uuid: 1, name: { en: "Test" }, achievementId: 100 };
    expect(isEncounterCleared(new Set([100]), false, duty)).toBe(-1);
    expect(isEncounterCleared(new Set(), true, duty)).toBe(-1);
  });

  it("evaluates achievementId, maxAchievementOneOf, maxAchievementAllOf, and minAchievementId precedence", () => {
    const byId: DutyEntry = { uuid: 1, name: { en: "By ID" }, achievementId: 500 };
    expect(isEncounterCleared(new Set([500]), true, byId)).toBe(1);
    expect(isEncounterCleared(new Set([999]), true, byId)).toBe(0);

    const byOneOfWithMin: DutyEntry = {
      uuid: 0,
      name: { en: "Sastasha" },
      minAchievementId: 789,
      maxAchievementOneOf: [783, 663],
    };
    expect(isEncounterCleared(new Set([783]), true, byOneOfWithMin)).toBe(1);
    expect(isEncounterCleared(new Set([789]), true, byOneOfWithMin)).toBe(-1);
    expect(isEncounterCleared(new Set([999]), true, byOneOfWithMin)).toBe(0);

    const byAllOf: DutyEntry = {
      uuid: 2,
      name: { en: "All Of" },
      maxAchievementAllOf: [10, 20],
    };
    expect(isEncounterCleared(new Set([10, 20]), true, byAllOf)).toBe(1);
    expect(isEncounterCleared(new Set([10]), true, byAllOf)).toBe(0);

    const noIds: DutyEntry = { uuid: 3, name: { en: "Manual Only" } };
    expect(isEncounterCleared(new Set([10]), true, noIds)).toBe(-1);
  });

  it("applies manual overrides only when verified status is -1", () => {
    const manual = new Set([0, 1, 2]);
    expect(resolveDutyStatus(-1, manual, 0)).toBe(2);
    expect(resolveDutyStatus(1, manual, 1)).toBe(1);
    expect(resolveDutyStatus(0, manual, 2)).toBe(0);
    expect(resolveDutyStatus(-1, new Set(), 0)).toBe(-1);
  });

  it("applies spoiler blur rules according to spoilersOption, spoilersUntil, and expansion gates", () => {
    const duty: DutyEntry = {
      uuid: 50,
      name: { en: "Ultima's Bane" },
      spoilers: true,
      spoilersUntil: 788,
      expansion: "3x",
    };

    // Guests without a character see readable content
    expect(
      isDutyBlurred(duty, undefined, {
        hasCharacter: false,
        achievements: new Set(),
        achievementsPublic: false,
        spoilersOption: 0,
      }),
    ).toBe(false);

    // Option 2 always shows content
    expect(
      isDutyBlurred(duty, 0, {
        hasCharacter: true,
        achievements: new Set(),
        achievementsPublic: false,
        spoilersOption: 2,
      }),
    ).toBe(false);

    // Missing expansion gate (1139 for 3x) blurs even if spoilersUntil (788) is unlocked
    expect(
      isDutyBlurred(duty, 0, {
        hasCharacter: true,
        achievements: new Set([788]),
        achievementsPublic: true,
        spoilersOption: 0,
      }),
    ).toBe(true);

    // Unlocking both spoilersUntil (788) and expansion gate (1139) reveals under option 0
    expect(
      isDutyBlurred(duty, 0, {
        hasCharacter: true,
        achievements: new Set([788, 1139]),
        achievementsPublic: true,
        spoilersOption: 0,
      }),
    ).toBe(false);

    // Option 1 still blurs story-related content even if cleared
    expect(
      isDutyBlurred(duty, 1, {
        hasCharacter: true,
        achievements: new Set([788, 1139]),
        achievementsPublic: true,
        spoilersOption: 1,
      }),
    ).toBe(true);
  });

  it("evaluates patch badge visibility and progress percentages", () => {
    const duty: DutyEntry = { uuid: 1, name: { en: "HW Duty" }, expansion: "3x" };
    expect(shouldShowPatchBadge(duty, 0, true, 0)).toBe(true);
    expect(shouldShowPatchBadge(duty, 0, false, 0)).toBe(false);
    expect(shouldShowPatchBadge(duty, 0, false, 1)).toBe(true);
    expect(shouldShowPatchBadge(duty, 1, false, 1)).toBe(false);
    expect(shouldShowPatchBadge(duty, 1, false, 2)).toBe(true);

    const duties: DutyEntry[] = [
      { uuid: 1, name: { en: "A" } },
      { uuid: 2, name: { en: "B" } },
      { uuid: 3, name: { en: "C" } },
    ];
    expect(computeDutyProgress(duties, { 1: 1, 2: -1, 3: 0 }, new Set([2]))).toEqual({
      cleared: 2,
      total: 3,
      percent: 66,
    });
  });
});

describe("Checklist merging and countdown formatting", () => {
  it("populates all defaults for an empty character and preserves custom/hidden/completed state", () => {
    const nowSec = Math.floor(Date.UTC(2026, 11, 24, 16, 0, 0) / 1000); // after 15:00 UTC reset
    const afterResetTs = getLastDailyReset(nowSec) + 60;
    const beforeResetTs = getLastDailyReset(nowSec) - 60;

    const merged = mergeChecklistWithDefaults(
      "daily",
      [
        {
          id: "row-1",
          kind: "daily",
          itemKey: "daily-duty-roulettes",
          customLabel: null,
          position: 0,
          hidden: false,
          lastCompletedAt: afterResetTs,
        },
        {
          id: "row-2",
          kind: "daily",
          itemKey: "daily-mini-cactpot",
          customLabel: null,
          position: 1,
          hidden: true,
          lastCompletedAt: beforeResetTs,
        },
        {
          id: "row-retired",
          kind: "daily",
          itemKey: "retired-default-key",
          customLabel: null,
          position: 2,
          hidden: false,
          lastCompletedAt: afterResetTs,
        },
        {
          id: "row-custom",
          kind: "daily",
          itemKey: null,
          customLabel: "Craft raid food",
          position: 50,
          hidden: false,
          lastCompletedAt: afterResetTs,
        },
      ],
      DEFAULT_DAILY_CHECKLIST,
      "fr",
      nowSec,
    );

    expect(merged).toHaveLength(DEFAULT_DAILY_CHECKLIST.length + 1);
    expect(merged[0]).toMatchObject({
      itemKey: "daily-duty-roulettes",
      label: "Missions aléatoires",
      completed: true,
      hidden: false,
    });
    expect(merged.find((i) => i.itemKey === "daily-mini-cactpot")).toMatchObject({
      hidden: true,
      completed: false, // reset automatically rolled over!
    });
    expect(merged.find((i) => i.itemKey === "retired-default-key")).toBeUndefined();
    expect(merged.find((i) => i.customLabel === "Craft raid food")).toMatchObject({
      custom: true,
      completed: true,
    });

    const weeklies = mergeChecklistWithDefaults("weekly", [], DEFAULT_WEEKLY_CHECKLIST, "en", nowSec);
    expect(countHiddenChecklistItems(merged, weeklies)).toBe(1);
  });

  it("formats reset countdowns for days/hours, hours/minutes, and minutes/seconds", () => {
    const units = {
      daysShort: (d: number) => `${d}d`,
      hoursShort: (h: number) => `${h}h`,
      minutesShort: (m: number) => `${m}m`,
      secondsShort: (s: number) => `${s}s`,
    };
    expect(formatResetCountdown(1000 + 2 * 86400 + 5 * 3600, 1000, true, units)).toBe("2d 5h");
    expect(formatResetCountdown(1000 + 3 * 3600 + 15 * 60, 1000, false, units)).toBe("3h 15m");
    expect(formatResetCountdown(1000 + 12 * 60 + 9, 1000, false, units)).toBe("12m 9s");
  });
});

describe("Profile lookup helpers", () => {
  it("resolves gendered French/German race and tribe names", () => {
    expect(resolveGenderedName(RACES, 2, 1, "fr")).toBe("Élézen");
    expect(resolveGenderedName(RACES, 2, 2, "fr")).toBe("Élézène");
    expect(resolveGenderedName(TRIBES, 1, 2, "de")).toBe("Wiesländerin");
    expect(resolveGenderedName(TRIBES, 7, 1, "ja")).toBe("サンシーカー");
  });

  it("falls back to base class when upgraded job is not unlocked yet", () => {
    const pldSlot = JOB_ROLE_GROUPS[0]!.rows[0]![0]!;
    expect(resolveJobSlotState(pldSlot, { "1": 18 })).toMatchObject({
      abbr: "gla",
      level: 18,
      unlocked: true,
      isMaxLevel: false,
    });
    expect(resolveJobSlotState(pldSlot, { "19": 100 })).toMatchObject({
      abbr: "pld",
      level: 100,
      unlocked: true,
      isMaxLevel: true,
    });
    expect(resolveJobSlotState(pldSlot, {})).toMatchObject({
      abbr: "pld",
      level: 0,
      unlocked: false,
    });
  });
});
