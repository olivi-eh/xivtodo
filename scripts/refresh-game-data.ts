import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { ENCOUNTER_CATEGORIES } from "../web/shared/data/encounters.js";
import {
  CollectionCatalogSchema,
  SUPPORTED_LOCALES,
  type CollectionCatalog,
  type LocaleCode,
} from "../web/shared/data/catalog.js";

const RawCollectSourceSchema = z.object({
  type: z.string().nullish(),
  text: z.string().nullish(),
});

const RawCollectEntrySchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  icon: z.string().url(),
  tradeable: z
    .boolean()
    .nullish()
    .transform((v) => Boolean(v)),
  patch: z
    .string()
    .nullish()
    .transform((v) => (v ?? "").trim()),
  sources: z
    .array(RawCollectSourceSchema)
    .nullish()
    .transform((list) =>
      (list ?? [])
        .map((s) => ({
          type: (s.type ?? "").trim(),
          text: (s.text ?? "").trim(),
        }))
        .filter((s) => s.type.length > 0 && s.text.length > 0),
    ),
});

const RawCollectResponseSchema = z.object({
  results: z.array(RawCollectEntrySchema),
});

type RawCollectEntry = z.infer<typeof RawCollectEntrySchema>;
type CollectionKind = "mounts" | "minions";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const LOCAL_V1_DBS_DIR = path.join(REPO_ROOT, "frontend", "src", "assets", "dbs");
const LITESTONE_DATA_DIR = path.join(REPO_ROOT, "litestone", "data");
const WEB_COLLECTIONS_DIR = path.join(REPO_ROOT, "web", "app", "data", "collections");

const KINDS: readonly CollectionKind[] = ["mounts", "minions"];
const REMOTE_DELAY_MS = 500;

function normalizeLookupName(name: string): string {
  return name
    .normalize("NFKC")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function loadDataset(
  kind: CollectionKind,
  locale: LocaleCode,
  remote: boolean,
): Promise<RawCollectEntry[]> {
  if (remote) {
    const url = `https://ffxivcollect.com/api/${kind}?language=${locale}`;
    const response = await fetch(url, {
      headers: { "User-Agent": "xivtodo-game-data-refresh/2.0 (https://xivtodo.com)" },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
    }
    const parsed = RawCollectResponseSchema.parse(await response.json());
    await sleep(REMOTE_DELAY_MS);
    return parsed.results;
  }

  const filePath = path.join(LOCAL_V1_DBS_DIR, locale, `${kind}.json`);
  const raw = await readFile(filePath, "utf8");
  const parsed = RawCollectResponseSchema.parse(JSON.parse(raw));
  return parsed.results;
}

function buildNameToIdMap(kind: CollectionKind, entries: RawCollectEntry[]): Record<string, number> {
  const map = new Map<string, number>();
  const duplicates: string[] = [];

  for (const entry of entries) {
    const key = normalizeLookupName(entry.name);
    if (!key) continue;
    const existing = map.get(key);
    if (existing !== undefined && existing !== entry.id) {
      duplicates.push(`${key} (${existing} vs ${entry.id})`);
    }
    map.set(key, entry.id);
  }

  if (duplicates.length > 0) {
    console.warn(`[refresh-game-data] Warning: duplicate ${kind} names: ${duplicates.join(", ")}`);
  }

  const sortedKeys = [...map.keys()].sort((a, b) => a.localeCompare(b));
  const out: Record<string, number> = {};
  for (const key of sortedKeys) {
    out[key] = map.get(key)!;
  }
  return out;
}

function buildTrimmedCatalog(entries: RawCollectEntry[]): CollectionCatalog {
  const sorted = [...entries].sort((a, b) => a.id - b.id);
  const catalog: CollectionCatalog = {};
  for (const entry of sorted) {
    catalog[String(entry.id)] = {
      name: entry.name,
      icon: entry.icon,
      tradeable: entry.tradeable,
      patch: entry.patch,
      sources: entry.sources,
    };
  }
  return CollectionCatalogSchema.parse(catalog);
}

function collectReferencedRewardIds(): { mounts: Set<number>; minions: Set<number> } {
  const mounts = new Set<number>();
  const minions = new Set<number>();

  for (const entries of Object.values(ENCOUNTER_CATEGORIES)) {
    for (const entry of entries) {
      if (entry.mounts) {
        for (const id of entry.mounts) mounts.add(id);
      }
      if (entry.minions) {
        for (const id of entry.minions) minions.add(id);
      }
    }
  }
  return { mounts, minions };
}

async function main(): Promise<void> {
  const remote = process.argv.includes("--remote");
  const referenced = collectReferencedRewardIds();

  await mkdir(LITESTONE_DATA_DIR, { recursive: true });

  for (const locale of SUPPORTED_LOCALES) {
    const localeDir = path.join(WEB_COLLECTIONS_DIR, locale);
    await mkdir(localeDir, { recursive: true });

    for (const kind of KINDS) {
      const entries = await loadDataset(kind, locale, remote);
      const catalog = buildTrimmedCatalog(entries);

      // Verify referential integrity against curated encounters
      const requiredIds = kind === "mounts" ? referenced.mounts : referenced.minions;
      const missingIds = [...requiredIds].filter((id) => !(String(id) in catalog));
      if (missingIds.length > 0) {
        throw new Error(
          `[refresh-game-data] Missing referenced ${kind} IDs in ${locale}: ${missingIds.join(", ")}`,
        );
      }

      const webOutPath = path.join(localeDir, `${kind}.json`);
      await writeFile(webOutPath, `${JSON.stringify(catalog)}\n`, "utf8");
      console.log(
        `[refresh-game-data] Wrote ${Object.keys(catalog).length} ${locale}/${kind} -> ${path.relative(REPO_ROOT, webOutPath)}`,
      );

      // Also refresh litestone EN name -> ID reverse lookup map
      if (locale === "en") {
        const nameMap = buildNameToIdMap(kind, entries);
        const litestoneOutPath = path.join(LITESTONE_DATA_DIR, `${kind}.json`);
        await writeFile(litestoneOutPath, `${JSON.stringify(nameMap, null, 2)}\n`, "utf8");
        console.log(
          `[refresh-game-data] Wrote ${Object.keys(nameMap).length} litestone ${kind} -> ${path.relative(REPO_ROOT, litestoneOutPath)}`,
        );
      }
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
