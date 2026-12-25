import { z } from "zod";

export const SUPPORTED_LOCALES = ["en", "fr", "de", "ja"] as const;
export type LocaleCode = (typeof SUPPORTED_LOCALES)[number];

export type ExpansionCode = "2x" | "3x" | "4x" | "5x" | "6x" | "7x";

export type DutyIconType =
  | "dngs"
  | "trials"
  | "raids"
  | "guild"
  | "high"
  | "expl"
  | "vc"
  | "msq"
  | "sidequest"
  | "encounterquest"
  | "tribal"
  | "deliveries"
  | "combat"
  | "gathering"
  | "crafting"
  | "relic"
  | "leveling"
  | "magnifier"
  | "deepdungeons"
  | "fate"
  | "field"
  | "treasure"
  | "island"
  | "mentor"
  | "blu";

export interface LocalizedText {
  en: string;
  fr?: string;
  de?: string;
  ja?: string;
}

export interface DutyEntry {
  uuid: number;
  name: LocalizedText;
  achievementId?: number;
  minAchievementId?: number;
  maxAchievementOneOf?: number[];
  maxAchievementAllOf?: number[];
  isMsq?: boolean;
  spoilers?: boolean;
  spoilersUntil?: number;
  bold?: boolean;
  expansion?: ExpansionCode;
  lodestoneId?: string;
  mounts?: number[];
  minions?: number[];
}

export interface DutyGroupRef<K extends string = string> {
  key: K;
  titleKey: string;
  icon: DutyIconType;
  showTotal?: boolean;
}

export interface ChecklistDefaultItem {
  key: string;
  legacyNameEn: string;
  name: Record<LocaleCode, string>;
}

export interface CollectionSource {
  type: string;
  text: string;
}

export interface CollectionItemMeta {
  name: string;
  icon: string;
  tradeable: boolean;
  patch: string;
  sources: CollectionSource[];
}

export type CollectionCatalog = Record<string, CollectionItemMeta>;

export const LocalizedTextSchema = z.object({
  en: z.string().min(1),
  fr: z.string().min(1).optional(),
  de: z.string().min(1).optional(),
  ja: z.string().min(1).optional(),
});

export const ExpansionCodeSchema = z.enum(["2x", "3x", "4x", "5x", "6x", "7x"]);

export const DutyEntrySchema = z.object({
  uuid: z.number().int().nonnegative(),
  name: LocalizedTextSchema,
  achievementId: z.number().int().positive().optional(),
  minAchievementId: z.number().int().positive().optional(),
  maxAchievementOneOf: z.array(z.number().int().positive()).min(1).optional(),
  maxAchievementAllOf: z.array(z.number().int().positive()).min(1).optional(),
  isMsq: z.boolean().optional(),
  spoilers: z.boolean().optional(),
  spoilersUntil: z.number().int().positive().optional(),
  bold: z.boolean().optional(),
  expansion: ExpansionCodeSchema.optional(),
  lodestoneId: z.string().min(1).optional(),
  mounts: z.array(z.number().int().positive()).min(1).optional(),
  minions: z.array(z.number().int().positive()).min(1).optional(),
});

export const ChecklistDefaultItemSchema = z.object({
  key: z.string().min(1).max(80),
  legacyNameEn: z.string().min(1).max(120),
  name: z.object({
    en: z.string().min(1),
    fr: z.string().min(1),
    de: z.string().min(1),
    ja: z.string().min(1),
  }),
});

export const CollectionSourceSchema = z.object({
  type: z.string().min(1),
  text: z.string().min(1),
});

export const CollectionItemMetaSchema = z.object({
  name: z.string().min(1),
  icon: z.string().url(),
  tradeable: z.boolean(),
  patch: z.string(),
  sources: z.array(CollectionSourceSchema),
});

export const CollectionCatalogSchema = z.record(
  z.string().regex(/^\d+$/),
  CollectionItemMetaSchema,
);

export function normalizeLocaleCode(locale: string): LocaleCode {
  const lower = locale.toLowerCase();
  if (lower.startsWith("fr")) return "fr";
  if (lower.startsWith("de")) return "de";
  if (lower.startsWith("ja")) return "ja";
  return "en";
}

export function getLocalizedName(text: LocalizedText, locale: string): string {
  const code = normalizeLocaleCode(locale);
  return text[code] || text.en;
}
