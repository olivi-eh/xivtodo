import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

interface CollectEntry {
  id: number;
  name: string;
}

interface CollectResponse {
  results: CollectEntry[];
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LITESTONE_ROOT = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(LITESTONE_ROOT, "..");
const DATA_DIR = path.join(LITESTONE_ROOT, "data");
const LOCAL_DBS_DIR = path.join(REPO_ROOT, "frontend", "src", "assets", "dbs", "en");

export function normalizeLookupName(name: string): string {
  return name
    .normalize("NFKC")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

async function loadDataset(kind: "mounts" | "minions", remote: boolean): Promise<CollectEntry[]> {
  if (remote) {
    const url = `https://ffxivcollect.com/api/${kind}?language=en`;
    const response = await fetch(url, {
      headers: { "User-Agent": "litestone-data-refresh/1.0 (https://xivtodo.com)" },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
    }
    const payload = (await response.json()) as CollectResponse;
    return payload.results;
  }

  const filePath = path.join(LOCAL_DBS_DIR, `${kind}.json`);
  const raw = await readFile(filePath, "utf8");
  const payload = JSON.parse(raw) as CollectResponse;
  return payload.results;
}

function buildNameToIdMap(kind: string, entries: CollectEntry[]): Record<string, number> {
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
    console.warn(`[bootstrap-data] Warning: duplicate ${kind} names: ${duplicates.join(", ")}`);
  }

  // Deterministic sorted keys for minimal diffs in PRs
  const sortedKeys = [...map.keys()].sort((a, b) => a.localeCompare(b));
  const out: Record<string, number> = {};
  for (const key of sortedKeys) {
    out[key] = map.get(key)!;
  }
  return out;
}

async function main(): Promise<void> {
  const remote = process.argv.includes("--remote");
  await mkdir(DATA_DIR, { recursive: true });

  for (const kind of ["mounts", "minions"] as const) {
    const entries = await loadDataset(kind, remote);
    const map = buildNameToIdMap(kind, entries);
    const outPath = path.join(DATA_DIR, `${kind}.json`);
    await writeFile(outPath, `${JSON.stringify(map, null, 2)}\n`, "utf8");
    console.log(
      `[bootstrap-data] Wrote ${Object.keys(map).length} ${kind} (${remote ? "remote FFXIV Collect" : "local v1 dbs"}) -> ${path.relative(LITESTONE_ROOT, outPath)}`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
