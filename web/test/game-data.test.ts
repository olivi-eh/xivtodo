import { describe, expect, it } from "vitest";
import enLocale from "../i18n/locales/en.json";
import frLocale from "../i18n/locales/fr.json";
import deLocale from "../i18n/locales/de.json";
import jaLocale from "../i18n/locales/ja.json";
import enMounts from "../app/data/collections/en/mounts.json";
import frMounts from "../app/data/collections/fr/mounts.json";
import deMounts from "../app/data/collections/de/mounts.json";
import jaMounts from "../app/data/collections/ja/mounts.json";
import enMinions from "../app/data/collections/en/minions.json";
import frMinions from "../app/data/collections/fr/minions.json";
import deMinions from "../app/data/collections/de/minions.json";
import jaMinions from "../app/data/collections/ja/minions.json";
import litestoneMounts from "../../litestone/data/mounts.json";
import litestoneMinions from "../../litestone/data/minions.json";
import litestoneProfileLookups from "../../litestone/data/profile-lookups.json";
import litestoneJobs from "../../litestone/data/jobs.json";
import { ALL_DUTY_ENTRIES } from "../shared/data/all-duties";
import {
  ChecklistDefaultItemSchema,
  CollectionCatalogSchema,
  DutyEntrySchema,
} from "../shared/data/catalog";
import { CHALLENGE_CATEGORIES, CHALLENGE_SECTIONS } from "../shared/data/challenges";
import { DEFAULT_DAILY_CHECKLIST, DEFAULT_WEEKLY_CHECKLIST } from "../shared/data/checklists";
import { ENCOUNTER_CATEGORIES, ENCOUNTER_EXPANSIONS } from "../shared/data/encounters";
import {
  GRAND_COMPANIES,
  GUARDIANS,
  JOB_ROLE_GROUPS,
  RACES,
  TOWNS,
  TRIBES,
} from "../shared/data/profile-lookups";
import { QUESTLINE_CATEGORIES, QUESTLINE_SECTIONS } from "../shared/data/questlines";

function flattenKeys(obj: Record<string, unknown>, prefix = ""): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(out, flattenKeys(value as Record<string, unknown>, full));
    } else {
      out[full] = value;
    }
  }
  return out;
}

function extractPlaceholders(value: unknown): string[] {
  if (typeof value !== "string") return [];
  return [...value.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).sort();
}

describe("Curated game data catalogs", () => {
  it("validates every duty entry against DutyEntrySchema with unique UUIDs", () => {
    expect(ALL_DUTY_ENTRIES.length).toBe(723);
    const seen = new Set<number>();

    for (const entry of ALL_DUTY_ENTRIES) {
      DutyEntrySchema.parse(entry);
      expect(seen.has(entry.uuid), `Duplicate UUID ${entry.uuid}`).toBe(false);
      seen.add(entry.uuid);
    }
    // Verify Sastasha UUID 0 is present
    expect(seen.has(0)).toBe(true);
  });

  it("ensures every layout group references a real category with non-empty entries", () => {
    for (const exp of ENCOUNTER_EXPANSIONS) {
      for (const group of [...exp.columns.flat(), ...exp.profileGroups]) {
        expect(ENCOUNTER_CATEGORIES[group.key].length).toBeGreaterThan(0);
      }
    }
    for (const section of QUESTLINE_SECTIONS) {
      for (const group of [...section.columns.flat(), ...section.profileGroups]) {
        expect(QUESTLINE_CATEGORIES[group.key].length).toBeGreaterThan(0);
      }
    }
    for (const section of CHALLENGE_SECTIONS) {
      for (const group of [...section.columns.flat(), ...section.profileGroups]) {
        expect(CHALLENGE_CATEGORIES[group.key].length).toBeGreaterThan(0);
      }
    }
  });

  it("validates default daily and weekly checklists with unique keys", () => {
    const allDefaults = [...DEFAULT_DAILY_CHECKLIST, ...DEFAULT_WEEKLY_CHECKLIST];
    const seenKeys = new Set<string>();
    for (const item of allDefaults) {
      ChecklistDefaultItemSchema.parse(item);
      expect(seenKeys.has(item.key)).toBe(false);
      seenKeys.add(item.key);
    }
    expect(DEFAULT_DAILY_CHECKLIST.length).toBe(13);
    expect(DEFAULT_WEEKLY_CHECKLIST.length).toBe(18);
  });
});

describe("Per-language mount and minion catalogs", () => {
  const mountCatalogs = [
    ["en", enMounts],
    ["fr", frMounts],
    ["de", deMounts],
    ["ja", jaMounts],
  ] as const;

  const minionCatalogs = [
    ["en", enMinions],
    ["fr", frMinions],
    ["de", deMinions],
    ["ja", jaMinions],
  ] as const;

  it("validates all generated mount and minion catalogs against CollectionCatalogSchema", () => {
    for (const [lang, catalog] of mountCatalogs) {
      const parsed = CollectionCatalogSchema.parse(catalog);
      expect(Object.keys(parsed).length, `mounts/${lang}`).toBeGreaterThan(300);
    }
    for (const [lang, catalog] of minionCatalogs) {
      const parsed = CollectionCatalogSchema.parse(catalog);
      expect(Object.keys(parsed).length, `minions/${lang}`).toBeGreaterThan(500);
    }
  });

  it("contains every mount and minion ID referenced in curated encounters across all locales", () => {
    const referencedMounts = new Set<number>();
    const referencedMinions = new Set<number>();
    for (const entry of Object.values(ENCOUNTER_CATEGORIES).flat()) {
      for (const id of entry.mounts ?? []) referencedMounts.add(id);
      for (const id of entry.minions ?? []) referencedMinions.add(id);
    }

    for (const [lang, catalog] of mountCatalogs) {
      const map = catalog as Record<string, unknown>;
      for (const id of referencedMounts) {
        expect(String(id) in map, `Missing mount #${id} in ${lang}`).toBe(true);
      }
    }

    for (const [lang, catalog] of minionCatalogs) {
      const map = catalog as Record<string, unknown>;
      for (const id of referencedMinions) {
        expect(String(id) in map, `Missing minion #${id} in ${lang}`).toBe(true);
      }
    }
  });

  it("matches litestone reverse name-to-ID map IDs", () => {
    const mountIds = new Set(Object.values(litestoneMounts));
    const minionIds = new Set(Object.values(litestoneMinions));
    for (const id of mountIds) {
      expect(String(id) in enMounts, `litestone mount ID ${id} missing from web catalog`).toBe(true);
    }
    for (const id of minionIds) {
      expect(String(id) in enMinions, `litestone minion ID ${id} missing from web catalog`).toBe(true);
    }
  });
});

describe("Profile lookups parity with litestone", () => {
  it("covers every race, tribe, guardian, town, grand company, and job ID defined in litestone", () => {
    for (const id of new Set(Object.values(litestoneProfileLookups.races))) {
      expect(RACES[id], `Missing race ${id}`).toBeDefined();
    }
    for (const id of new Set(Object.values(litestoneProfileLookups.tribes))) {
      expect(TRIBES[id], `Missing tribe ${id}`).toBeDefined();
    }
    for (const id of new Set(Object.values(litestoneProfileLookups.guardians))) {
      expect(GUARDIANS[id], `Missing guardian ${id}`).toBeDefined();
    }
    for (const id of new Set(Object.values(litestoneProfileLookups.towns))) {
      expect(TOWNS[id], `Missing town ${id}`).toBeDefined();
    }
    for (const id of new Set(Object.values(litestoneProfileLookups.grandCompanies))) {
      expect(GRAND_COMPANIES[id], `Missing grand company ${id}`).toBeDefined();
    }

    const coveredJobIds = new Set<number>();
    for (const group of JOB_ROLE_GROUPS) {
      for (const slot of group.rows.flat()) {
        coveredJobIds.add(slot.id);
        if (slot.baseClassId !== undefined) coveredJobIds.add(slot.baseClassId);
      }
    }
    for (const id of new Set(Object.values(litestoneJobs))) {
      expect(coveredJobIds.has(id), `Missing job ID ${id} in JOB_ROLE_GROUPS`).toBe(true);
    }
  });
});

describe("Web i18n locale parity", () => {
  const base = flattenKeys(enLocale as Record<string, unknown>);
  const others = [
    ["fr", frLocale],
    ["de", deLocale],
    ["ja", jaLocale],
  ] as const;

  for (const [lang, messages] of others) {
    it(`${lang}.json has identical keys and placeholders to en.json`, () => {
      const flat = flattenKeys(messages as Record<string, unknown>);
      expect(Object.keys(flat).sort()).toEqual(Object.keys(base).sort());
      for (const [key, enVal] of Object.entries(base)) {
        expect(extractPlaceholders(flat[key]), `Placeholder mismatch for ${lang}:${key}`).toEqual(
          extractPlaceholders(enVal),
        );
      }
    });
  }
});
