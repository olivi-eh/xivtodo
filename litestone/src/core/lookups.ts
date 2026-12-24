import profileLookups from "../../data/profile-lookups.json" with { type: "json" };
import jobsMap from "../../data/jobs.json" with { type: "json" };
import mountsMap from "../../data/mounts.json" with { type: "json" };
import minionsMap from "../../data/minions.json" with { type: "json" };

export function normalizeLookupName(name: string): string {
  return name
    .normalize("NFKC")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

const races: Record<string, number> = profileLookups.races;
const tribes: Record<string, number> = profileLookups.tribes;
const guardians: Record<string, number> = profileLookups.guardians;
const towns: Record<string, number> = profileLookups.towns;
const grandCompanies: Record<string, number> = profileLookups.grandCompanies;
const grandCompanyRanks: Record<string, number> = profileLookups.grandCompanyRanks;
const jobs: Record<string, number> = jobsMap;
const mounts: Record<string, number> = mountsMap;
const minions: Record<string, number> = minionsMap;

export function resolveRaceId(name: string): number | null {
  return races[normalizeLookupName(name)] ?? null;
}

export function resolveTribeId(name: string): number | null {
  return tribes[normalizeLookupName(name)] ?? null;
}

export function resolveGuardianId(name: string): number | null {
  return guardians[normalizeLookupName(name)] ?? null;
}

export function resolveTownId(name: string): number | null {
  return towns[normalizeLookupName(name)] ?? null;
}

export function resolveGender(symbol: string): 0 | 1 | 2 {
  const trimmed = symbol.trim();
  if (trimmed === "♂") return 1;
  if (trimmed === "♀") return 2;
  return 0;
}

export function resolveGrandCompany(raw: string): {
  grandCompanyId: number | null;
  grandCompanyRankId: number | null;
} {
  const parts = raw.split("/").map((p) => p.trim());
  const gcRaw = parts[0] ?? "";
  const rankRaw = parts[1] ?? "";

  const grandCompanyId = grandCompanies[normalizeLookupName(gcRaw)] ?? null;
  if (grandCompanyId === null) {
    return { grandCompanyId: null, grandCompanyRankId: null };
  }

  // Strip faction word anywhere in the rank string (e.g. "Second Flame Lieutenant", "Chief Storm Sergeant"),
  // matching backend/models/gcrank/gcrank.go
  const normalizedRank = normalizeLookupName(rankRaw).replace(/\b(storm|flame|serpent)\s+/g, "");
  const grandCompanyRankId = grandCompanyRanks[normalizedRank] ?? null;

  return { grandCompanyId, grandCompanyRankId };
}

export function resolveJobId(tooltipOrName: string): number | null {
  // Profile tooltip uses "Paladin / Gladiator" when job stone is unlocked, or "Gladiator" if base class only.
  // Taking the first segment yields the exact UnlockedState job/class.
  const primary = tooltipOrName.split("/")[0] ?? "";
  const normalized = normalizeLookupName(primary);
  if (jobs[normalized] !== undefined) {
    return jobs[normalized]!;
  }
  const withoutLimited = normalized.replace(/\s*\(limited job\)$/, "");
  return jobs[withoutLimited] ?? null;
}

export function resolveMountId(name: string): number | null {
  return mounts[normalizeLookupName(name)] ?? null;
}

export function resolveMinionId(name: string): number | null {
  return minions[normalizeLookupName(name)] ?? null;
}

export const lookupTables = {
  races,
  tribes,
  guardians,
  towns,
  grandCompanies,
  grandCompanyRanks,
  jobs,
  mounts,
  minions,
} as const;
