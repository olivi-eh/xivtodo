import type { DutyEntry, ExpansionCode } from "../data/catalog";

/**
 * Verified encounter completion state from Lodestone achievements:
 * - `1`: Verified cleared via achievement
 * - `0`: Verified not cleared
 * - `-1`: Unknown (cannot determine from achievements alone)
 */
export type VerifiedDutyStatus = -1 | 0 | 1;

/**
 * Effective completion state including manual user overrides:
 * - `2`: Manually marked cleared by the user
 */
export type EffectiveDutyStatus = VerifiedDutyStatus | 2;

export const EXPANSION_GATE_ACHIEVEMENTS: Record<ExpansionCode, number> = {
  "2x": 788,
  "3x": 1139,
  "4x": 1794,
  "5x": 2298,
  "6x": 2958,
  "7x": 3496,
};

/**
 * Determines whether a character has cleared an encounter/questline/challenge based on
 * Lodestone achievements. Preserves the exact conditional precedence from v1.
 */
export function isEncounterCleared(
  achievements: ReadonlySet<number>,
  achievementsPublic: boolean,
  entry: DutyEntry,
): VerifiedDutyStatus {
  if (!achievementsPublic || achievements.size === 0) return -1;
  if (entry.achievementId !== undefined && achievements.has(entry.achievementId)) return 1;
  if (entry.maxAchievementOneOf?.some((id) => achievements.has(id))) return 1;
  if (entry.maxAchievementAllOf?.length) {
    return entry.maxAchievementAllOf.every((id) => achievements.has(id)) ? 1 : 0;
  }
  if (entry.minAchievementId !== undefined) {
    return achievements.has(entry.minAchievementId) ? -1 : 0;
  }
  if (entry.maxAchievementOneOf?.length) return 0;
  if (entry.achievementId === undefined) return -1;
  return 0;
}

export function computeVerifiedEncounters(
  entries: readonly DutyEntry[],
  achievements: ReadonlySet<number>,
  achievementsPublic: boolean,
): Record<number, VerifiedDutyStatus> {
  const result: Record<number, VerifiedDutyStatus> = {};
  for (const entry of entries) {
    result[entry.uuid] = isEncounterCleared(achievements, achievementsPublic, entry);
  }
  return result;
}

export function resolveDutyStatus(
  verified: VerifiedDutyStatus | undefined,
  manualOverrideIds: ReadonlySet<number>,
  uuid: number,
): EffectiveDutyStatus | undefined {
  if (verified === undefined) return undefined;
  if (verified === -1 && manualOverrideIds.has(uuid)) return 2;
  return verified;
}

export interface SpoilerEvalOptions {
  hasCharacter: boolean;
  achievements: ReadonlySet<number>;
  achievementsPublic: boolean;
  spoilersOption: 0 | 1 | 2;
}

/**
 * Evaluates whether a duty entry's title should be spoiler-blurred for the viewer.
 * Guests without an active character see unblurred titles for SEO & browsing.
 */
export function isDutyBlurred(
  entry: DutyEntry,
  status: EffectiveDutyStatus | undefined,
  options: SpoilerEvalOptions,
): boolean {
  if (!options.hasCharacter) return false;
  if (options.spoilersOption === 2) return false;

  let blur = false;

  if (entry.spoilers) {
    const showIfAllowed = Boolean(
      entry.spoilersUntil !== undefined && options.achievements.has(entry.spoilersUntil),
    );
    if (options.spoilersOption === 1 || (status === 0 && !showIfAllowed)) {
      blur = true;
    }
    if (!options.achievementsPublic && !showIfAllowed) {
      blur = true;
    }
  }

  if (entry.expansion) {
    const gateId = EXPANSION_GATE_ACHIEVEMENTS[entry.expansion];
    if (!options.achievements.has(gateId)) {
      blur = true;
    }
  }

  return blur;
}

export function shouldShowPatchBadge(
  entry: DutyEntry,
  status: EffectiveDutyStatus | undefined,
  blurred: boolean,
  patchNumsOption: 0 | 1 | 2,
): boolean {
  if (!entry.expansion) return false;
  if (patchNumsOption === 2) return true;
  if (patchNumsOption === 1) return status !== 1 && status !== 2;
  return blurred;
}

export function computeDutyProgress(
  entries: readonly DutyEntry[],
  verifiedMap: Record<number, VerifiedDutyStatus>,
  manualOverrideIds: ReadonlySet<number>,
): { cleared: number; total: number; percent: number } {
  const total = entries.length;
  if (total === 0) return { cleared: 0, total: 0, percent: 0 };

  let cleared = 0;
  for (const entry of entries) {
    const status = resolveDutyStatus(verifiedMap[entry.uuid], manualOverrideIds, entry.uuid);
    if (status === 1 || status === 2) {
      cleared += 1;
    }
  }

  return {
    cleared,
    total,
    percent: Math.floor((cleared / total) * 100),
  };
}
