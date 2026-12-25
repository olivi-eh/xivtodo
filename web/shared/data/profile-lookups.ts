import type { ExploratoryLevels } from "@xivtodo/db";
import { normalizeLocaleCode, type LocaleCode } from "./catalog";

export interface GenderedLocalizedName {
  en: string;
  fr: string | { m: string; f: string };
  de: string | { m: string; f: string };
  ja: string;
}

export interface SimpleLocalizedName {
  en: string;
  fr: string;
  de: string;
  ja: string;
}

export type JobRole = "tank" | "healer" | "dps" | "crafter" | "gatherer";

export interface JobSlotDefinition {
  /** Primary (upgraded) job ID in Lodestone / FFXIV */
  id: number;
  /** Job abbreviation used in i18n (`profile.job.<abbr>`) and icon CSS (`.ffxiv-job-<abbr>`) */
  abbr: string;
  /** Optional base class ID (e.g. Gladiator 1 for Paladin 19) */
  baseClassId?: number;
  /** Optional base class abbreviation */
  baseClassAbbr?: string;
  role: JobRole;
  maxLevel: number;
}

export const RACES: Record<number, GenderedLocalizedName> = {
  1: { en: "Hyur", fr: "Hyur", de: "Hyuran", ja: "ヒューラン" },
  2: { en: "Elezen", fr: { m: "Élézen", f: "Élézène" }, de: "Elezen", ja: "エレゼン" },
  3: { en: "Lalafell", fr: { m: "Lalafell", f: "Lalafelle" }, de: "Lalafell", ja: "ララフェル" },
  4: { en: "Miqo'te", fr: "Miqo'te", de: "Miqo'te", ja: "ミコッテ" },
  5: { en: "Roegadyn", fr: { m: "Roegadyn", f: "Roegadyne" }, de: "Roegadyn", ja: "ルガディン" },
  6: { en: "Au Ra", fr: "Ao Ra", de: "Au Ra", ja: "アウラ" },
  7: { en: "Hrothgar", fr: "Hrothgar", de: "Hrothgar", ja: "ロスガル" },
  8: { en: "Viera", fr: "Viéra", de: "Viera", ja: "ヴィエラ" },
};

export const TRIBES: Record<number, GenderedLocalizedName> = {
  1: { en: "Midlander", fr: { m: "Hyurois", f: "Hyuroise" }, de: { m: "Wiesländer", f: "Wiesländerin" }, ja: "ミッドランダー" },
  2: { en: "Highlander", fr: { m: "Hyurgoth", f: "Hyurgothe" }, de: { m: "Hochländer", f: "Hochländerin" }, ja: "ハイランダー" },
  3: { en: "Wildwood", fr: "Sylvestre", de: "Erlschatten", ja: "フォレスター" },
  4: { en: "Duskwight", fr: "Crépusculaire", de: { m: "Dunkelalb", f: "Dunkelalbin" }, ja: "シェーダー" },
  5: { en: "Plainsfolk", fr: "Peuple des plaines", de: "Halmling", ja: "プレーンフォーク" },
  6: { en: "Dunesfolk", fr: "Peuple des dunes", de: "Sandling", ja: "デューンフォーク" },
  7: { en: "Seeker of the Sun", fr: "Tribu du Soleil", de: "Goldtatze", ja: "サンシーカー" },
  8: { en: "Keeper of the Moon", fr: "Tribu de la Lune", de: { m: "Mondstreuner", f: "Mondstreunerin" }, ja: "ムーンキーパー" },
  9: { en: "Sea Wolf", fr: "Clan de la Mer", de: { m: "Seewolf", f: "Seewölfin" }, ja: "ゼーヴォルフ" },
  10: { en: "Hellsguard", fr: "Clan du Feu", de: "Lohengarde", ja: "ローエンガルデ" },
  11: { en: "Raen", fr: "Raen", de: "Raen", ja: "アウラ・レン" },
  12: { en: "Xaela", fr: "Xaela", de: "Xaela", ja: "アウラ・ゼラ" },
  13: { en: "Helions", fr: "Hélions", de: "Helion", ja: "ヘリオン" },
  14: { en: "The Lost", fr: "Égarés", de: { m: "Losgelöster", f: "Losgelöste" }, ja: "ロスト" },
  15: { en: "Rava", fr: "Rava", de: "Rava", ja: "ラヴァ・ヴィエラ" },
  16: { en: "Veena", fr: "Veena", de: "Veena", ja: "ヴィナ・ヴィエラ" },
};

export const GUARDIANS: Record<number, SimpleLocalizedName> = {
  1: { en: "Halone, the Fury", fr: "Halone, la Conquérante", de: "Halone, die Kriegerin", ja: "戦神ハルオーネ" },
  2: { en: "Menphina, the Lover", fr: "Menphina, la Bien-aimée", de: "Menphina, die Liebende", ja: "月神メネフィナ" },
  3: { en: "Thaliak, the Scholar", fr: "Thaliak, l'Érudit", de: "Thaliak, der Gelehrte", ja: "河神サリャク" },
  4: { en: "Nymeia, the Spinner", fr: "Nymeia, la Fileuse", de: "Nymeia, die Spinnerin", ja: "紡神ニメーヤ" },
  5: { en: "Llymlaen, the Navigator", fr: "Llymlaen, la Navigatrice", de: "Llymlaen, die Seefahrerin", ja: "航神リムレーン" },
  6: { en: "Oschon, the Wanderer", fr: "Oschon, le Vagabond", de: "Oschon, der Wanderer", ja: "山神オシュオン" },
  7: { en: "Byregot, the Builder", fr: "Byregot, le Bâtisseur", de: "Byregot, der Handwerker", ja: "工神ビエルゴ" },
  8: { en: "Rhalgr, the Destroyer", fr: "Rhalgr, le Destructeur", de: "Rhalgr, der Zerstörer", ja: "壊神ラールガー" },
  9: { en: "Azeyma, the Warden", fr: "Azeyma, la Gardienne", de: "Azeyma, die Wächterin", ja: "日神アーゼマ" },
  10: { en: "Nald'thal, the Traders", fr: "Nald'thal, les Marchands", de: "Nald'thal, die Händler", ja: "商神ナルザル" },
  11: { en: "Nophica, the Matron", fr: "Nophica, la Mère", de: "Nophica, die Ernährerin", ja: "豊穣神ノフィカ" },
  12: { en: "Althyk, the Keeper", fr: "Althyk, le Contemplateur", de: "Althyk, der Zeitgott", ja: "時神アルジク" },
};

export const TOWNS: Record<number, SimpleLocalizedName> = {
  1: { en: "Limsa Lominsa", fr: "Limsa Lominsa", de: "Limsa Lominsa", ja: "リムサ・ロミンサ" },
  2: { en: "Gridania", fr: "Gridania", de: "Gridania", ja: "グリダニア" },
  3: { en: "Ul'dah", fr: "Ul'dah", de: "Ul'dah", ja: "ウルダハ" },
};

export const GRAND_COMPANIES: Record<number, SimpleLocalizedName> = {
  1: { en: "Maelstrom", fr: "Maelstrom", de: "Mahlstrom", ja: "黒渦団" },
  2: { en: "Order of the Twin Adder", fr: "Ordre des Deux Vipères", de: "Bruderschaft der Morgenviper", ja: "双蛇党" },
  3: { en: "Immortal Flames", fr: "Immortels", de: "Legion der Unsterblichen", ja: "不滅隊" },
};

export const MAX_JOB_LEVEL_STANDARD = 100;
export const MAX_JOB_LEVEL_BLU = 80;
export const MAX_JOB_LEVEL_BST = 50;

export interface ExploratoryMissionDefinition {
  key: keyof ExploratoryLevels;
  labelKey: string;
  maxLevel: number;
}

export const EXPLORATORY_MISSIONS: readonly ExploratoryMissionDefinition[] = [
  { key: "eureka", labelKey: "profile.elementalLevel", maxLevel: 60 },
  { key: "bozja", labelKey: "profile.resistanceRank", maxLevel: 25 },
  { key: "occultCrescent", labelKey: "profile.knowledgeLevel", maxLevel: 40 },
];

export function resolveExploratoryMissionState(
  mission: ExploratoryMissionDefinition,
  exploratoryLevels: ExploratoryLevels | null | undefined,
): {
  level: number;
  unlocked: boolean;
  isMaxLevel: boolean;
  progressPercent: number;
} {
  const raw = exploratoryLevels?.[mission.key];
  const level = typeof raw === "number" && raw > 0 ? raw : 0;
  const unlocked = level > 0;
  const isMaxLevel = level >= mission.maxLevel;
  const progressPercent = unlocked ? Math.min(100, (level / mission.maxLevel) * 100) : 0;
  return { level, unlocked, isMaxLevel, progressPercent };
}

export const JOB_ROLE_GROUPS: ReadonlyArray<{
  role: JobRole;
  titleKey: string;
  rows: ReadonlyArray<readonly JobSlotDefinition[]>;
}> = [
  {
    role: "tank",
    titleKey: "profile.tanks",
    rows: [
      [
        { id: 19, abbr: "pld", baseClassId: 1, baseClassAbbr: "gla", role: "tank", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 21, abbr: "war", baseClassId: 3, baseClassAbbr: "mrd", role: "tank", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 32, abbr: "drk", role: "tank", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 37, abbr: "gnb", role: "tank", maxLevel: MAX_JOB_LEVEL_STANDARD },
      ],
    ],
  },
  {
    role: "healer",
    titleKey: "profile.healers",
    rows: [
      [
        { id: 24, abbr: "whm", baseClassId: 6, baseClassAbbr: "cnj", role: "healer", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 28, abbr: "sch", role: "healer", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 33, abbr: "ast", role: "healer", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 40, abbr: "sge", role: "healer", maxLevel: MAX_JOB_LEVEL_STANDARD },
      ],
    ],
  },
  {
    role: "dps",
    titleKey: "profile.dps",
    rows: [
      [
        { id: 20, abbr: "mnk", baseClassId: 2, baseClassAbbr: "pgl", role: "dps", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 22, abbr: "drg", baseClassId: 4, baseClassAbbr: "lnc", role: "dps", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 30, abbr: "nin", baseClassId: 29, baseClassAbbr: "rog", role: "dps", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 34, abbr: "sam", role: "dps", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 39, abbr: "rpr", role: "dps", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 41, abbr: "vpr", role: "dps", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 43, abbr: "bst", role: "dps", maxLevel: MAX_JOB_LEVEL_BST },
      ],
      [
        { id: 23, abbr: "brd", baseClassId: 5, baseClassAbbr: "arc", role: "dps", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 31, abbr: "mch", role: "dps", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 38, abbr: "dnc", role: "dps", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 25, abbr: "blm", baseClassId: 7, baseClassAbbr: "thm", role: "dps", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 27, abbr: "smn", baseClassId: 26, baseClassAbbr: "acn", role: "dps", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 35, abbr: "rdm", role: "dps", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 42, abbr: "pct", role: "dps", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 36, abbr: "blu", role: "dps", maxLevel: MAX_JOB_LEVEL_BLU },
      ],
    ],
  },
  {
    role: "crafter",
    titleKey: "profile.crafters",
    rows: [
      [
        { id: 8, abbr: "crp", role: "crafter", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 9, abbr: "bsm", role: "crafter", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 10, abbr: "arm", role: "crafter", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 11, abbr: "gsm", role: "crafter", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 12, abbr: "ltw", role: "crafter", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 13, abbr: "wvr", role: "crafter", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 14, abbr: "alc", role: "crafter", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 15, abbr: "cul", role: "crafter", maxLevel: MAX_JOB_LEVEL_STANDARD },
      ],
    ],
  },
  {
    role: "gatherer",
    titleKey: "profile.gatherers",
    rows: [
      [
        { id: 16, abbr: "min", role: "gatherer", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 17, abbr: "btn", role: "gatherer", maxLevel: MAX_JOB_LEVEL_STANDARD },
        { id: 18, abbr: "fsh", role: "gatherer", maxLevel: MAX_JOB_LEVEL_STANDARD },
      ],
    ],
  },
];

export function resolveGenderedName(
  map: Record<number, GenderedLocalizedName>,
  id: number | null | undefined,
  gender: number,
  locale: string,
): string | null {
  if (!id) return null;
  const entry = map[id];
  if (!entry) return null;
  const code: LocaleCode = normalizeLocaleCode(locale);
  const val = entry[code];
  if (typeof val === "string") return val;
  return gender === 2 ? val.f : val.m;
}

export function resolveSimpleLookupName(
  map: Record<number, SimpleLocalizedName>,
  id: number | null | undefined,
  locale: string,
): string | null {
  if (!id) return null;
  const entry = map[id];
  if (!entry) return null;
  const code: LocaleCode = normalizeLocaleCode(locale);
  return entry[code];
}

export function getGuardianIconPath(guardianId: number | null | undefined): string | null {
  if (!guardianId || !GUARDIANS[guardianId]) return null;
  return `/icons/guardian-${guardianId}.png`;
}

export function getTownIconPath(townId: number | null | undefined): string | null {
  if (!townId || !TOWNS[townId]) return null;
  return `/icons/town-${townId}.png`;
}

export function getGrandCompanyIconPath(
  gcId: number | null | undefined,
  rankId: number | null | undefined,
): string | null {
  if (!gcId || !GRAND_COMPANIES[gcId]) return null;
  const clampedRank = rankId && rankId >= 1 && rankId <= 19 ? rankId : 1;
  return `/icons/gc-${gcId}-${clampedRank}.png`;
}

/**
 * Resolves the displayed job abbreviation and current level for a job slot.
 * If the character has unlocked the upgraded job, uses that; otherwise falls back to
 * the base class if leveled; otherwise returns unlocked = false with the upgraded job's abbr.
 */
export function resolveJobSlotState(
  slot: JobSlotDefinition,
  jobLevels: Record<string, number> | null | undefined,
): {
  abbr: string;
  level: number;
  unlocked: boolean;
  isMaxLevel: boolean;
  progressPercent: number;
} {
  const levels = jobLevels ?? {};
  const upgradedLevel = levels[String(slot.id)];
  const baseLevel = slot.baseClassId !== undefined ? levels[String(slot.baseClassId)] : undefined;

  let abbr = slot.abbr;
  let level = 0;

  if (typeof upgradedLevel === "number" && upgradedLevel > 0) {
    level = upgradedLevel;
  } else if (typeof baseLevel === "number" && baseLevel > 0 && slot.baseClassAbbr) {
    abbr = slot.baseClassAbbr;
    level = baseLevel;
  }

  const unlocked = level > 0;
  const isMaxLevel = level >= slot.maxLevel;
  // Logarithmic progress scale matching v1 for natural visual progression
  const progressPercent = unlocked
    ? Math.min(100, (Math.pow(1.03, level + 1) / Math.pow(1.03, slot.maxLevel + 1)) * 100)
    : 0;

  return { abbr, level, unlocked, isMaxLevel, progressPercent };
}
