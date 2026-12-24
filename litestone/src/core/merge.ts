import { PLAYING_SINCE_ACHIEVEMENT_ID } from "./parsers/achievements.js";
import type { ScrapedAchievements, ScrapedCollection } from "./types.js";

export interface StoredCollections {
  achievements: ScrapedAchievements | null;
  mounts: number[];
  minions: number[];
}

export interface FreshCollections {
  achievements: ScrapedAchievements | null;
  mounts: ScrapedCollection | null;
  minions: ScrapedCollection | null;
}

export interface MergedCollections {
  achievements: ScrapedAchievements | null;
  mounts: number[];
  minions: number[];
  keptStored: {
    achievements: boolean;
    mounts: boolean;
    minions: boolean;
  };
}

/**
 * Monotonic collection guard ported from v1's keepCollectedEntities (backend/handlers/characters.go).
 * Achievements, mounts, and minions cannot be lost in-game, so a refresh never shrinks stored
 * collections — with the single exception that achievements are cleared when the character turns
 * achievements private.
 */
export function mergeCollections(fresh: FreshCollections, stored: StoredCollections | null): MergedCollections {
  const keptStored = {
    achievements: false,
    mounts: false,
    minions: false,
  };

  // Achievements
  let mergedAchievements: ScrapedAchievements | null = fresh.achievements;
  if (stored?.achievements && fresh.achievements) {
    if (fresh.achievements.private) {
      // Turned private: accept empty private state
      mergedAchievements = fresh.achievements;
    } else {
      const freshCount = Object.keys(fresh.achievements.achievements).length;
      const storedCount = Object.keys(stored.achievements.achievements).length;
      if (freshCount < storedCount) {
        keptStored.achievements = true;
        mergedAchievements = stored.achievements;
      } else {
        // Union timestamps so no previously seen achievement is ever dropped
        const union = { ...stored.achievements.achievements, ...fresh.achievements.achievements };
        const totalAchievements = Math.max(fresh.achievements.totalAchievements, Object.keys(union).length);
        mergedAchievements = {
          private: false,
          totalAchievements,
          totalAchievementPoints: Math.max(
            fresh.achievements.totalAchievementPoints,
            stored.achievements.totalAchievementPoints,
          ),
          achievements: union,
          playingSince: union[PLAYING_SINCE_ACHIEVEMENT_ID] ?? fresh.achievements.playingSince,
        };
      }
    }
  } else if (!fresh.achievements && stored?.achievements) {
    keptStored.achievements = true;
    mergedAchievements = stored.achievements;
  }

  // Mounts
  const freshMounts = fresh.mounts?.ids ?? [];
  const storedMounts = stored?.mounts ?? [];
  let mergedMounts: number[];
  if (stored && freshMounts.length < storedMounts.length) {
    keptStored.mounts = true;
    mergedMounts = [...storedMounts].sort((a, b) => a - b);
  } else {
    mergedMounts = [...new Set([...storedMounts, ...freshMounts])].sort((a, b) => a - b);
  }

  // Minions
  const freshMinions = fresh.minions?.ids ?? [];
  const storedMinions = stored?.minions ?? [];
  let mergedMinions: number[];
  if (stored && freshMinions.length < storedMinions.length) {
    keptStored.minions = true;
    mergedMinions = [...storedMinions].sort((a, b) => a - b);
  } else {
    mergedMinions = [...new Set([...storedMinions, ...freshMinions])].sort((a, b) => a - b);
  }

  return {
    achievements: mergedAchievements,
    mounts: mergedMounts,
    minions: mergedMinions,
    keptStored,
  };
}
