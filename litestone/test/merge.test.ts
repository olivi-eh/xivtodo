import { describe, expect, it } from "vitest";
import { mergeCollections, type StoredCollections } from "../src/core/merge.js";
import type { ScrapedAchievements } from "../src/core/types.js";

function makeAchievements(count: number, isPrivate = false): ScrapedAchievements {
  const achievements: Record<string, number> = {};
  for (let i = 1; i <= count; i++) {
    achievements[String(i)] = 1_600_000_000 + i;
  }
  return {
    private: isPrivate,
    totalAchievements: isPrivate ? 0 : count,
    totalAchievementPoints: isPrivate ? 0 : count * 10,
    achievements: isPrivate ? {} : achievements,
    playingSince: !isPrivate && count >= 789 ? 1_600_000_789 : null,
  };
}

function range(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i + 1);
}

describe("mergeCollections (monotonic keepCollectedEntities guard)", () => {
  it("keeps stored achievements, mounts, and minions when a refresh returns fewer", () => {
    const stored: StoredCollections = {
      achievements: makeAchievements(1698),
      mounts: range(300),
      minions: range(400),
    };
    const merged = mergeCollections(
      {
        achievements: makeAchievements(100),
        mounts: { ids: [], unmappedNames: [] },
        minions: { ids: [], unmappedNames: [] },
      },
      stored,
    );

    expect(merged.keptStored).toEqual({ achievements: true, mounts: true, minions: true });
    expect(Object.keys(merged.achievements!.achievements)).toHaveLength(1698);
    expect(merged.mounts).toHaveLength(300);
    expect(merged.minions).toHaveLength(400);
  });

  it("accepts progress and unions newly obtained entities", () => {
    const stored: StoredCollections = {
      achievements: makeAchievements(10),
      mounts: [1, 2, 3],
      minions: [10, 20],
    };
    const merged = mergeCollections(
      {
        achievements: makeAchievements(12),
        mounts: { ids: [1, 2, 3, 4], unmappedNames: [] },
        minions: { ids: [10, 20, 30], unmappedNames: [] },
      },
      stored,
    );

    expect(merged.keptStored).toEqual({ achievements: false, mounts: false, minions: false });
    expect(Object.keys(merged.achievements!.achievements)).toHaveLength(12);
    expect(merged.mounts).toEqual([1, 2, 3, 4]);
    expect(merged.minions).toEqual([10, 20, 30]);
  });

  it("drops stored achievements when profile turns private, while keeping mounts and minions", () => {
    const stored: StoredCollections = {
      achievements: makeAchievements(1698),
      mounts: range(300),
      minions: range(400),
    };
    const merged = mergeCollections(
      {
        achievements: makeAchievements(0, true),
        mounts: { ids: range(301), unmappedNames: [] },
        minions: { ids: range(401), unmappedNames: [] },
      },
      stored,
    );

    expect(merged.achievements?.private).toBe(true);
    expect(Object.keys(merged.achievements!.achievements)).toHaveLength(0);
    expect(merged.mounts).toHaveLength(301);
    expect(merged.minions).toHaveLength(401);
  });

  it("accepts fresh collections when no stored data exists", () => {
    const merged = mergeCollections(
      {
        achievements: makeAchievements(5),
        mounts: { ids: [1], unmappedNames: [] },
        minions: { ids: [2], unmappedNames: [] },
      },
      null,
    );

    expect(Object.keys(merged.achievements!.achievements)).toHaveLength(5);
    expect(merged.mounts).toEqual([1]);
    expect(merged.minions).toEqual([2]);
  });
});
