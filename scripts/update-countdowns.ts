import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CountdownItemJsonSchema,
  CountdownsFileSchema,
  type CountdownItemJson,
  type CountdownsFile,
} from "../web/shared/schemas/countdowns.js";
import {
  classifyLodestoneTopic,
  extractLodestoneBodyHtml,
  extractSpecialEventUrl,
  formatPrSummary,
  htmlToPlainText,
  normalizeUrl,
  reconcileCountdowns,
  type FeedPost,
  type FetchedCandidatePost,
} from "./lib/countdowns-parser.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const COUNTDOWNS_JSON_PATH = path.join(REPO_ROOT, "web", "shared", "data", "countdowns.json");

const USER_AGENT = "xivtodo-countdowns-bot/2.0 (+https://xivtodo.com)";
const FETCH_TIMEOUT_MS = 15_000;
const POLITE_DELAY_MS = 500;
const LOOKBACK_DAYS = 30;

interface CliOptions {
  dryRun: boolean;
  noLlm: boolean;
  summaryFile: string | null;
}

function parseArgs(argv: string[]): CliOptions {
  const opts: CliOptions = {
    dryRun: false,
    noLlm: false,
    summaryFile: null,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      opts.dryRun = true;
    } else if (arg === "--no-llm") {
      opts.noLlm = true;
    } else if (arg === "--summary-file") {
      opts.summaryFile = argv[i + 1] ?? null;
      i++;
    }
  }

  return opts;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchText(url: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json, text/html;q=0.9, */*;q=0.8",
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText} for ${url}`);
    }
    return await response.text();
  } finally {
    clearTimeout(timeout);
  }
}

interface LodestoneNewsApiItem {
  id?: string;
  url?: string;
  title?: string;
  time?: string;
  description?: string;
}

function normalizePublishedAt(raw: string | undefined, fallbackIso: string): string {
  if (!raw) return fallbackIso;
  const ms = Date.parse(raw);
  if (!Number.isFinite(ms)) return fallbackIso;
  return new Date(ms).toISOString().replace(/\.000Z$/, "Z");
}

async function fetchFromLodestoneNewsApi(
  endpoint: "topics" | "maintenance",
  limit: number,
  nowIso: string,
): Promise<FeedPost[]> {
  const raw = await fetchText(`https://lodestonenews.com/news/${endpoint}?locale=na&limit=${limit}`);
  const parsed = JSON.parse(raw) as unknown;
  if (!Array.isArray(parsed)) {
    throw new Error(`Unexpected response format from lodestonenews.com/news/${endpoint}`);
  }

  const posts: FeedPost[] = [];
  for (const item of parsed as LodestoneNewsApiItem[]) {
    if (!item.url || !item.title || !item.url.startsWith("https://")) continue;
    posts.push({
      id: item.id || item.url,
      title: item.title.trim(),
      url: item.url.trim(),
      publishedAt: normalizePublishedAt(item.time, nowIso),
      description: item.description?.trim(),
    });
  }
  return posts;
}

/**
 * Fallback direct scraper for official NA Lodestone listing pages if lodestonenews.com is down.
 */
async function fetchFromOfficialLodestone(
  endpoint: "topics" | "maintenance",
  nowIso: string,
): Promise<FeedPost[]> {
  const listUrl =
    endpoint === "topics"
      ? "https://na.finalfantasyxiv.com/lodestone/topics/"
      : "https://na.finalfantasyxiv.com/lodestone/news/category/2";
  const html = await fetchText(listUrl);

  const hrefPattern =
    endpoint === "topics"
      ? /<a[^>]+href="(\/lodestone\/topics\/detail\/[a-f0-9]+)"[^>]*>([\s\S]*?)<\/a>/gi
      : /<a[^>]+href="(\/lodestone\/news\/detail\/[a-f0-9]+)"[^>]*>([\s\S]*?)<\/a>/gi;

  const posts: FeedPost[] = [];
  const seen = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = hrefPattern.exec(html)) !== null) {
    const relPath = match[1]!;
    const fullUrl = `https://na.finalfantasyxiv.com${relPath}`;
    if (seen.has(fullUrl)) continue;
    const title = htmlToPlainText(match[2]!).replace(/\n+/g, " ").trim();
    if (title.length < 4) continue;
    seen.add(fullUrl);
    posts.push({
      id: relPath.split("/").pop() || fullUrl,
      title,
      url: fullUrl,
      publishedAt: nowIso,
    });
    if (posts.length >= 20) break;
  }
  return posts;
}

async function fetchFeed(
  endpoint: "topics" | "maintenance",
  limit: number,
  nowIso: string,
): Promise<FeedPost[]> {
  try {
    return await fetchFromLodestoneNewsApi(endpoint, limit, nowIso);
  } catch (err) {
    console.warn(
      `[countdowns] lodestonenews.com/${endpoint} failed (${err instanceof Error ? err.message : String(err)}); falling back to official Lodestone.`,
    );
    return await fetchFromOfficialLodestone(endpoint, nowIso);
  }
}

interface GeminiCandidateResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

interface LlmExtractionResult {
  items?: Array<{
    action?: "add" | "review" | "skip";
    countdown?: CountdownItemJson;
    note?: string;
  }>;
}

/**
 * Optional Gemini structured extraction step for pendingReview ("maybe") candidates.
 * Only runs when `GEMINI_API_KEY` is explicitly provided; validates every proposal strictly
 * against `CountdownItemJsonSchema` and enforces source URL allow-listing.
 */
async function tryLlmPromotePending(
  file: CountdownsFile,
  candidatesByUrl: Map<string, FetchedCandidatePost>,
  apiKey: string,
): Promise<{ promoted: CountdownItemJson[]; updatedFile: CountdownsFile }> {
  if (file.pendingReview.length === 0) {
    return { promoted: [], updatedFile: file };
  }

  const allowedUrls = new Set<string>();
  const pendingPayloads = file.pendingReview.map((item) => {
    const fetched = candidatesByUrl.get(normalizeUrl(item.url));
    allowedUrls.add(normalizeUrl(item.url));
    if (fetched?.specialUrl) {
      allowedUrls.add(normalizeUrl(fetched.specialUrl));
    }
    return {
      title: item.title,
      url: item.url,
      specialUrl: fetched?.specialUrl,
      publishedAt: item.publishedAt,
      suggestedType: item.suggestedType,
      bodyExcerpt: (fetched?.specialBodyText || fetched?.bodyText || item.snippet || "").slice(0, 2500),
    };
  });

  const prompt = [
    "You maintain countdown entries for an FFXIV companion app (XIV ToDo).",
    "Given existing countdowns and candidate Lodestone posts, extract confirmed countdowns.",
    "Rules:",
    "- Only return action='add' when the post provides a clear confirmed UTC start timestamp (and end timestamp for events/keynotes; omit end for patches).",
    "- Use ISO-8601 UTC strings ending in Z (e.g. '2026-12-31T15:00:00Z'). PST is UTC-8, PDT is UTC-7, GMT is UTC+0. Round :59 end times up 1 minute to :00.",
    "- Allowed types: 'event' (seasonal, Moogle Treasure Trove, collabs), 'keynote' (Letter from the Producer LIVE, FanFest Keynote), 'patch' (numbered patches/expansions).",
    "- Use ONLY one of the provided url or specialUrl values. Never invent URLs or dates.",
    "- If dates are missing, uncertain, or ambiguous, return action='review'.",
    "- Return JSON matching { items: [{ action: 'add' | 'review' | 'skip', countdown?: { id, title, type, url, start, end? }, note?: string }] }.",
    "",
    `Existing countdowns: ${JSON.stringify(file.countdowns)}`,
    `Candidate posts: ${JSON.stringify(pendingPayloads)}`,
  ].join("\n");

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
        },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Gemini API HTTP ${response.status} ${response.statusText}`);
  }

  const body = (await response.json()) as GeminiCandidateResponse;
  const rawJson = body.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawJson) {
    return { promoted: [], updatedFile: file };
  }

  const parsed = JSON.parse(rawJson) as LlmExtractionResult;
  if (!Array.isArray(parsed.items)) {
    return { promoted: [], updatedFile: file };
  }

  const promoted: CountdownItemJson[] = [];
  const promotedUrls = new Set<string>();
  const existingIds = new Set(file.countdowns.map((c) => c.id));

  for (const proposal of parsed.items) {
    if (proposal.action !== "add" || !proposal.countdown) continue;
    const validated = CountdownItemJsonSchema.safeParse(proposal.countdown);
    if (!validated.success) continue;
    const item = validated.data;
    if (!item.url || !allowedUrls.has(normalizeUrl(item.url))) continue;
    if (existingIds.has(item.id)) continue;

    promoted.push(item);
    existingIds.add(item.id);
    promotedUrls.add(normalizeUrl(item.url));
  }

  if (promoted.length === 0) {
    return { promoted: [], updatedFile: file };
  }

  // Remove promoted candidates from pendingReview (matching either topic url or special url)
  const remainingPending = file.pendingReview.filter((pending) => {
    const fetched = candidatesByUrl.get(normalizeUrl(pending.url));
    if (promotedUrls.has(normalizeUrl(pending.url))) return false;
    if (fetched?.specialUrl && promotedUrls.has(normalizeUrl(fetched.specialUrl))) return false;
    return true;
  });

  const next = CountdownsFileSchema.parse({
    ...file,
    countdowns: [...file.countdowns, ...promoted],
    pendingReview: remainingPending,
  });

  return { promoted, updatedFile: next };
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  const now = new Date();
  const nowIso = now.toISOString().replace(/\.000Z$/, "Z");
  const lookbackCutoffMs = now.getTime() - LOOKBACK_DAYS * 24 * 60 * 60 * 1000;

  const rawFile = await readFile(COUNTDOWNS_JSON_PATH, "utf8");
  const current = CountdownsFileSchema.parse(JSON.parse(rawFile));

  console.log("[countdowns] Fetching recent NA Lodestone topics and maintenance notices...");
  const [topics, maintenances] = await Promise.all([
    fetchFeed("topics", 20, nowIso),
    fetchFeed("maintenance", 10, nowIso),
  ]);
  console.log(`[countdowns] Fetched ${topics.length} topics and ${maintenances.length} maintenance posts.`);

  const knownUrls = new Set<string>([
    ...current.ignoredUrls.map(normalizeUrl),
    ...current.countdowns.map((c) => c.url).filter((u): u is string => Boolean(u)).map(normalizeUrl),
  ]);

  const fetchedPosts: FetchedCandidatePost[] = [];
  const candidatesByUrl = new Map<string, FetchedCandidatePost>();

  // Fetch full body for relevant recent maintenance posts
  for (const post of maintenances) {
    if (Date.parse(post.publishedAt) < lookbackCutoffMs) continue;
    if (!/^all worlds(?:\s+emergency)?\s+maintenance\b/i.test(post.title)) continue;
    if (knownUrls.has(normalizeUrl(post.url))) continue;

    await sleep(POLITE_DELAY_MS);
    try {
      const html = await fetchText(post.url);
      fetchedPosts.push({
        ...post,
        kind: "maintenance",
        bodyText: htmlToPlainText(extractLodestoneBodyHtml(html)),
      });
    } catch (err) {
      console.warn(`[countdowns] Failed to fetch maintenance post ${post.url}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // Fetch full body (and linked special page) for relevant recent topic posts
  for (const post of topics) {
    if (Date.parse(post.publishedAt) < lookbackCutoffMs) continue;
    if (knownUrls.has(normalizeUrl(post.url))) continue;

    const classification = classifyLodestoneTopic(post.title);
    if (classification.action === "skip") continue;

    await sleep(POLITE_DELAY_MS);
    try {
      const html = await fetchText(post.url);
      const bodyText = htmlToPlainText(extractLodestoneBodyHtml(html));
      const specialUrl = extractSpecialEventUrl(html);
      let specialBodyText: string | undefined;

      if (specialUrl && !knownUrls.has(normalizeUrl(specialUrl))) {
        await sleep(POLITE_DELAY_MS);
        try {
          specialBodyText = htmlToPlainText(extractLodestoneBodyHtml(await fetchText(specialUrl)));
        } catch (err) {
          console.warn(`[countdowns] Failed to fetch special page ${specialUrl}: ${err instanceof Error ? err.message : String(err)}`);
        }
      }

      const candidate: FetchedCandidatePost = {
        ...post,
        kind: "topic",
        bodyText,
        specialUrl,
        specialBodyText,
      };
      fetchedPosts.push(candidate);
      candidatesByUrl.set(normalizeUrl(post.url), candidate);
    } catch (err) {
      console.warn(`[countdowns] Failed to fetch topic post ${post.url}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  const reconciled = reconcileCountdowns(current, fetchedPosts, now);
  let finalFile = reconciled.next;
  let llmUsed = false;

  const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
  if (!opts.noLlm && geminiApiKey && finalFile.pendingReview.length > 0) {
    console.log(`[countdowns] Running optional Gemini structured extraction on ${finalFile.pendingReview.length} pending item(s)...`);
    try {
      const llmResult = await tryLlmPromotePending(finalFile, candidatesByUrl, geminiApiKey);
      llmUsed = true;
      if (llmResult.promoted.length > 0) {
        finalFile = llmResult.updatedFile;
        reconciled.summary.added.push(...llmResult.promoted);
        reconciled.summary.countdownsChanged = true;
        reconciled.summary.fileChanged = true;
        if (finalFile.latestCountdownID === current.latestCountdownID) {
          finalFile = CountdownsFileSchema.parse({
            ...finalFile,
            latestCountdownID: current.latestCountdownID + 1,
          });
        }
      }
    } catch (err) {
      console.warn(`[countdowns] Optional Gemini step failed (continuing with deterministic results): ${err instanceof Error ? err.message : String(err)}`);
    }
  } else if (!opts.noLlm && !geminiApiKey) {
    console.log("[countdowns] LLM extraction skipped (GEMINI_API_KEY not set).");
  }

  const summaryMarkdown = formatPrSummary(reconciled.summary, { llmUsed });

  if (opts.summaryFile) {
    await writeFile(opts.summaryFile, summaryMarkdown, "utf8");
  }

  if (!reconciled.summary.fileChanged) {
    console.log("[countdowns] No countdown changes detected.");
    return;
  }

  if (opts.dryRun) {
    console.log("[countdowns] Dry run — would write updated web/shared/data/countdowns.json:\n");
    console.log(summaryMarkdown);
    return;
  }

  await writeFile(COUNTDOWNS_JSON_PATH, `${JSON.stringify(finalFile, null, 2)}\n`, "utf8");
  console.log("[countdowns] Updated web/shared/data/countdowns.json:\n");
  console.log(summaryMarkdown);
}

main().catch((err) => {
  console.error("[countdowns] Fatal error:", err);
  process.exit(1);
});
