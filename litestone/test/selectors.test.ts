import { describe, expect, it } from "vitest";
import { lookupTables, normalizeLookupName, resolveGrandCompany, resolveJobId } from "../src/core/lookups.js";
import { selectors, SelectorsSchema } from "../src/core/selectors.js";

describe("selectors and lookup maps integrity", () => {
  it("validates data/selectors.json against SelectorsSchema", () => {
    expect(() => SelectorsSchema.parse(selectors)).not.toThrow();
  });

  it("covers all 8 races, 16 tribes, 12 guardians, 3 towns, 3 GCs, and 19 GC ranks", () => {
    expect(new Set(Object.values(lookupTables.races)).size).toBe(8);
    expect(new Set(Object.values(lookupTables.tribes)).size).toBe(16);
    expect(new Set(Object.values(lookupTables.guardians)).size).toBe(12);
    expect(new Set(Object.values(lookupTables.towns)).size).toBe(3);
    expect(new Set(Object.values(lookupTables.grandCompanies)).size).toBe(3);
    expect(new Set(Object.values(lookupTables.grandCompanyRanks)).size).toBe(19);
  });

  it("covers every FFXIV job ID from 1 to 43 (including Viper, Pictomancer, Beastmaster)", () => {
    const ids = new Set(Object.values(lookupTables.jobs));
    for (let id = 1; id <= 43; id++) {
      expect(ids.has(id), `missing job ID ${id}`).toBe(true);
    }
    expect(resolveJobId("Paladin / Gladiator")).toBe(19);
    expect(resolveJobId("Gladiator")).toBe(1);
    expect(resolveJobId("Blue Mage (Limited Job)")).toBe(36);
    expect(resolveJobId("Beastmaster (Limited Job)")).toBe(43);
  });

  it("parses Grand Company faction rank prefixes matching v1 gcrank.go", () => {
    expect(resolveGrandCompany("Maelstrom / Storm Captain")).toEqual({
      grandCompanyId: 1,
      grandCompanyRankId: 11,
    });
    expect(resolveGrandCompany("Order of the Twin Adder / Serpent Second Lieutenant")).toEqual({
      grandCompanyId: 2,
      grandCompanyRankId: 9,
    });
    expect(resolveGrandCompany("Immortal Flames / Flame Corporal")).toEqual({
      grandCompanyId: 3,
      grandCompanyRankId: 4,
    });
    expect(resolveGrandCompany("Immortal Flames / Second Flame Lieutenant")).toEqual({
      grandCompanyId: 3,
      grandCompanyRankId: 9,
    });
    expect(resolveGrandCompany("Maelstrom / Chief Storm Sergeant")).toEqual({
      grandCompanyId: 1,
      grandCompanyRankId: 8,
    });
    expect(resolveGrandCompany("Order of the Twin Adder / First Serpent Lieutenant")).toEqual({
      grandCompanyId: 2,
      grandCompanyRankId: 10,
    });
  });

  it("has normalized lowercase keys and valid IDs in mounts and minions maps", () => {
    const mountEntries = Object.entries(lookupTables.mounts);
    const minionEntries = Object.entries(lookupTables.minions);

    expect(mountEntries.length).toBeGreaterThanOrEqual(350);
    expect(minionEntries.length).toBeGreaterThanOrEqual(580);

    for (const [key, id] of [...mountEntries, ...minionEntries]) {
      expect(key).toBe(normalizeLookupName(key));
      expect(Number.isInteger(id) && id > 0).toBe(true);
    }
  });
});
