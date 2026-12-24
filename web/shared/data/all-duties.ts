import type { DutyEntry } from "./catalog";
import { CHALLENGE_CATEGORIES } from "./challenges";
import { ENCOUNTER_CATEGORIES } from "./encounters";
import { QUESTLINE_CATEGORIES } from "./questlines";

export const ALL_DUTY_ENTRIES: readonly DutyEntry[] = [
  ...Object.values(ENCOUNTER_CATEGORIES).flat(),
  ...Object.values(QUESTLINE_CATEGORIES).flat(),
  ...Object.values(CHALLENGE_CATEGORIES).flat(),
];
