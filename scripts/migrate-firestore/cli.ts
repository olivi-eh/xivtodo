import { execFileSync } from "node:child_process";
import { createReadStream, createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import {
  formatCharacterTuple,
  formatChecklistItemTuple,
  formatCollectionTuple,
  formatOAuthAccountTuple,
  formatUserCharacterTuple,
  formatUserTuple,
  SQL_HEADERS,
  SqlStatementBatcher,
  utf8ByteLength,
} from "./sql-writer";
import { FirestoreMigrationAccumulator } from "./transform";
import type { RawExportLine } from "./types";

const MAX_SQL_FILE_BYTES = 500_000; // 500 KB per file for reliable resumable wrangler d1 execute uploads

class RotatingSqlFileWriter {
  private readonly dir: string;
  private readonly prefix: string;
  private fileIndex = 0;
  private currentBytes = 0;
  private stream: ReturnType<typeof createWriteStream> | null = null;
  public readonly files: string[] = [];

  constructor(dir: string, prefix: string) {
    this.dir = dir;
    this.prefix = prefix;
    mkdirSync(dir, { recursive: true });
  }

  writeStatement(sql: string): void {
    const chunk = `${sql}\n\n`;
    const bytes = utf8ByteLength(chunk);

    if (!this.stream || (this.currentBytes > 0 && this.currentBytes + bytes > MAX_SQL_FILE_BYTES)) {
      this.closeCurrent();
      this.fileIndex += 1;
      const filePath = join(
        this.dir,
        `${this.prefix}-${String(this.fileIndex).padStart(4, "0")}.sql`,
      );
      this.stream = createWriteStream(filePath, { encoding: "utf8" });
      this.files.push(filePath);
      this.currentBytes = 0;
    }

    this.stream.write(chunk);
    this.currentBytes += bytes;
  }

  private closeCurrent(): void {
    if (this.stream) {
      this.stream.end();
      this.stream = null;
    }
  }

  async close(): Promise<void> {
    if (!this.stream) return;
    const s = this.stream;
    this.stream = null;
    await new Promise<void>((res, rej) => {
      s.once("finish", res);
      s.once("error", rej);
      s.end();
    });
  }
}

interface CliArgs {
  input: string;
  outDir: string | null;
  snapshotTime: number;
  dryRun: boolean;
  applyStaging: boolean;
  includeCollections: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  let input = "";
  let outDir: string | null = null;
  let snapshotTime = Math.floor(Date.now() / 1000);
  let dryRun = false;
  let applyStaging = false;
  let includeCollections = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]!;
    if (arg === "--input" && argv[i + 1]) {
      input = argv[++i]!;
    } else if (arg === "--out-dir" && argv[i + 1]) {
      outDir = argv[++i]!;
    } else if (arg === "--snapshot-time" && argv[i + 1]) {
      snapshotTime = Number.parseInt(argv[++i]!, 10);
    } else if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--apply-staging") {
      applyStaging = true;
    } else if (arg === "--include-collections") {
      includeCollections = true;
    } else if (arg === "--help" || arg === "-h") {
      console.log(`Usage: npx tsx scripts/migrate-firestore/cli.ts --input <users.ndjson> [options]

Options:
  --input <path>           Path to NDJSON export of v1 Firestore users collection (required)
  --out-dir <dir>          Directory to write chunked SQL files (01-users .. 04-checklist-items)
  --snapshot-time <unix>   Unix timestamp (seconds) of the snapshot (default: now)
  --include-collections    Also migrate full Lodestone profiles and mounts/minions/achievements
                           (default: user-data-only with lightweight character stubs that auto-scrape)
  --dry-run                Parse & validate everything and print summary report without writing SQL
  --apply-staging          Apply generated SQL files in FK order to xivtodo-staging D1 via Wrangler
`);
      process.exit(0);
    }
  }

  if (!input && !applyStaging) {
    throw new Error("--input <users.ndjson> is required (unless only resuming --apply-staging with --out-dir)");
  }
  if (applyStaging && !outDir) {
    throw new Error("--out-dir <dir> is required when using --apply-staging");
  }
  if (!dryRun && !outDir) {
    throw new Error("Specify either --dry-run or --out-dir <dir>");
  }

  return { input, outDir, snapshotTime, dryRun, applyStaging, includeCollections };
}

function listOrderedSqlFiles(outDir: string): string[] {
  const stages = ["01-users", "02-characters", "03-user-characters", "04-checklist-items"];
  const ordered: string[] = [];
  for (const stage of stages) {
    const dir = join(outDir, stage);
    if (!existsSync(dir)) continue;
    const files = readdirSync(dir)
      .filter((f) => f.endsWith(".sql"))
      .sort()
      .map((f) => join(dir, f));
    ordered.push(...files);
  }
  return ordered;
}

function applySqlToStaging(outDir: string): void {
  const webDir = resolve(import.meta.dirname, "../../web");
  const checkpointPath = join(outDir, ".applied-staging.json");
  const applied = new Set<string>(
    existsSync(checkpointPath) ? (JSON.parse(readFileSync(checkpointPath, "utf8")) as string[]) : [],
  );

  const files = listOrderedSqlFiles(outDir);
  console.log(`\nApplying ${files.length} SQL batch file(s) to xivtodo-staging (${applied.size} already applied)...`);

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i]!;
    if (applied.has(file)) {
      continue;
    }

    console.log(`[${i + 1}/${files.length}] Executing ${file}`);
    execFileSync(
      "npx",
      ["wrangler", "d1", "execute", "xivtodo-staging", "--env", "staging", "--remote", "--file", file],
      { cwd: webDir, stdio: "inherit" },
    );

    applied.add(file);
    writeFileSync(checkpointPath, JSON.stringify([...applied], null, 2));
  }

  console.log("\nStaging D1 import complete!");
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.input) {
    const accumulator = new FirestoreMigrationAccumulator({
      snapshotSec: args.snapshotTime,
      includeCollections: args.includeCollections,
    });

    const writeFiles = !args.dryRun && args.outDir !== null;
    const writers = writeFiles
      ? {
          users: new RotatingSqlFileWriter(join(args.outDir!, "01-users"), "users"),
          oauth: new RotatingSqlFileWriter(join(args.outDir!, "01-users"), "oauth-accounts"),
          characters: new RotatingSqlFileWriter(join(args.outDir!, "02-characters"), "characters"),
          ...(args.includeCollections
            ? {
                collections: new RotatingSqlFileWriter(
                  join(args.outDir!, "02-characters"),
                  "collections",
                ),
              }
            : {}),
          userChars: new RotatingSqlFileWriter(
            join(args.outDir!, "03-user-characters"),
            "user-characters",
          ),
          checklist: new RotatingSqlFileWriter(
            join(args.outDir!, "04-checklist-items"),
            "checklist-items",
          ),
        }
      : null;

    let statementsGenerated = 0;
    let totalSqlBytes = 0;
    const countStatement = (writer?: RotatingSqlFileWriter) => (sql: string) => {
      statementsGenerated += 1;
      totalSqlBytes += utf8ByteLength(sql);
      writer?.writeStatement(sql);
    };

    const charHeader = args.includeCollections ? SQL_HEADERS.characters : SQL_HEADERS.characterStubs;

    const usersBatcher = new SqlStatementBatcher(
      SQL_HEADERS.users.prefix,
      SQL_HEADERS.users.suffix,
      countStatement(writers?.users),
    );
    const oauthBatcher = new SqlStatementBatcher(
      SQL_HEADERS.oauthAccounts.prefix,
      SQL_HEADERS.oauthAccounts.suffix,
      countStatement(writers?.oauth),
    );
    const charsBatcher = new SqlStatementBatcher(
      charHeader.prefix,
      charHeader.suffix,
      countStatement(writers?.characters),
    );
    const colsBatcher = new SqlStatementBatcher(
      SQL_HEADERS.characterCollections.prefix,
      SQL_HEADERS.characterCollections.suffix,
      countStatement(writers?.collections),
    );
    const userCharsBatcher = new SqlStatementBatcher(
      SQL_HEADERS.userCharacters.prefix,
      SQL_HEADERS.userCharacters.suffix,
      countStatement(writers?.userChars),
    );
    const checklistBatcher = new SqlStatementBatcher(
      SQL_HEADERS.checklistItems.prefix,
      SQL_HEADERS.checklistItems.suffix,
      countStatement(writers?.checklist),
    );

    const rl = createInterface({
      input: createReadStream(args.input, { encoding: "utf8" }),
      crlfDelay: Infinity,
    });

    let lineNo = 0;
    for await (const rawLine of rl) {
      lineNo += 1;
      const trimmed = rawLine.trim();
      if (!trimmed) continue;

      let parsed: RawExportLine;
      try {
        parsed = JSON.parse(trimmed) as RawExportLine;
      } catch (err) {
        console.error(`Failed to parse JSON on line ${lineNo}: ${(err as Error).message}`);
        continue;
      }

      const batch = accumulator.ingestDocument(parsed);
      if (!batch) continue;

      usersBatcher.push(formatUserTuple(batch.user));
      oauthBatcher.push(formatOAuthAccountTuple(batch.oauthAccount));
      for (const uc of batch.userCharacters) {
        userCharsBatcher.push(formatUserCharacterTuple(uc));
      }
      for (const item of batch.checklistItems) {
        checklistBatcher.push(formatChecklistItemTuple(item));
      }

      if (lineNo % 5000 === 0) {
        console.log(`Processed ${lineNo} NDJSON lines...`);
      }
    }

    usersBatcher.flush();
    oauthBatcher.flush();
    userCharsBatcher.flush();
    checklistBatcher.flush();

    const { characters, collections, report } = accumulator.finalize();
    for (const ch of characters) {
      charsBatcher.push(formatCharacterTuple(ch));
    }
    for (const col of collections) {
      colsBatcher.push(formatCollectionTuple(col));
    }
    charsBatcher.flush();
    colsBatcher.flush();

    if (writers) {
      await Promise.all(Object.values(writers).map((w) => w.close()));
    }

    console.log("\n=== Firestore -> D1 Migration Report ===");
    console.log(
      JSON.stringify(
        {
          ...report,
          sqlStatementsGenerated: statementsGenerated,
          totalSqlSizeKB: Number((totalSqlBytes / 1024).toFixed(1)),
          estimatedCollectionJsonMB: Number(
            (report.estimatedCollectionJsonBytes / (1024 * 1024)).toFixed(2),
          ),
          outputFiles: writers
            ? Object.values(writers).reduce((sum, w) => sum + w.files.length, 0)
            : 0,
        },
        null,
        2,
      ),
    );
  }

  if (args.applyStaging && args.outDir) {
    applySqlToStaging(args.outDir);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
