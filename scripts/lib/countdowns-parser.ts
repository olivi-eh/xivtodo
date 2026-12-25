import {
  CountdownsFileSchema,
  type CountdownItemJson,
  type CountdownsFile,
  type MaintenanceWindowJson,
  type PendingReviewItem,
} from "../../web/shared/schemas/countdowns.js";

export type CountdownType = CountdownItemJson["type"];

export interface FeedPost {
  id: string;
  title: string;
  url: string;
  publishedAt: string;
  description?: string;
}

export interface FetchedCandidatePost extends FeedPost {
  kind: "maintenance" | "topic";
  bodyText: string;
  specialUrl?: string;
  specialBodyText?: string;
}

export interface ParsedMaintenance {
  start: string;
  end: string;
  isPatchMaintenance: boolean;
  title: string;
  url: string;
}

export interface TopicClassification {
  action: "candidate" | "skip";
  suggestedType?: CountdownType;
  reason: string;
}

export interface ReconcileChangeSummary {
  added: CountdownItemJson[];
  updated: Array<{ before: CountdownItemJson; after: CountdownItemJson }>;
  removed: CountdownItemJson[];
  maintenanceUpdated: { before: MaintenanceWindowJson; after: MaintenanceWindowJson } | null;
  addedPendingReview: PendingReviewItem[];
  removedPendingReview: PendingReviewItem[];
  countdownsChanged: boolean;
  fileChanged: boolean;
}

export interface ReconcileResult {
  next: CountdownsFile;
  summary: ReconcileChangeSummary;
}

const PRUNE_GRACE_MS = 48 * 60 * 60 * 1000; // Keep ended events for 48 hours before auto-pruning
const PENDING_MAX_AGE_MS = 60 * 24 * 60 * 60 * 1000;

const MONTHS: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

const TZ_OFFSETS_HOURS: Record<string, number> = {
  PST: -8,
  PDT: -7,
  GMT: 0,
  UTC: 0,
};

const CANONICAL_EVENT_NAMES: Array<{ pattern: RegExp; title: string; slug: string; monthly?: boolean }> = [
  { pattern: /\bstarlight celebration\b/i, title: "Starlight Celebration", slug: "starlight-celebration" },
  { pattern: /\bheavensturn\b/i, title: "Heavensturn", slug: "heavensturn" },
  { pattern: /\bvalentione'?s day\b/i, title: "Valentione's Day", slug: "valentiones-day" },
  { pattern: /\blittle ladies'? day\b/i, title: "Little Ladies' Day", slug: "little-ladies-day" },
  { pattern: /\bhatching-?tide\b/i, title: "Hatching-tide", slug: "hatching-tide" },
  { pattern: /\bmake it rain\b/i, title: "Make It Rain Campaign", slug: "make-it-rain-campaign" },
  { pattern: /\bmoonfire faire\b/i, title: "Moonfire Faire", slug: "moonfire-faire" },
  { pattern: /\bthe rising\b/i, title: "The Rising", slug: "the-rising" },
  { pattern: /\ball saints'? wake\b/i, title: "All Saints' Wake", slug: "all-saints-wake" },
  {
    pattern: /\bmoogle treasure trove\b/i,
    title: "Moogle Treasure Trove",
    slug: "moogle-treasure-trove",
    monthly: true,
  },
];

const SKIP_TOPIC_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /\b(online store|optional items?|sale on|mog station)\b/i, reason: "Online Store / Mog Station promo" },
  { pattern: /\bfree login campaign\b/i, reason: "Free Login Campaign (excluded by convention)" },
  { pattern: /\b(sweepstakes|giveaway|contest|screenshot|fan art|cosplay)\b/i, reason: "Contest / sweepstakes promo" },
  { pattern: /\b(merchandise|vinyl|soundtrack|artbook|encyclopaedia|t-shirt|hoodie|figure|plush|cookbook|calendar)\b/i, reason: "Merchandise announcement" },
  { pattern: /\bduty commenced\b/i, reason: "Community livestream (Duty Commenced)" },
  { pattern: /\b(digest|recap)\b/i, reason: "Recap / digest of a past broadcast" },
  { pattern: /\b(crystalline conflict|feast|pvp season|ranked match|tournament)\b/i, reason: "PvP season / tournament" },
  { pattern: /\b(congratulations|winners?|results? announced)\b/i, reason: "Contest results" },
  { pattern: /\b(regarding|follow-up|recovery from|issue with|known issues)\b/i, reason: "Status / issue notice" },
];

const CANDIDATE_TOPIC_RULES: Array<{ pattern: RegExp; type: CountdownType; label: string }> = [
  { pattern: /\bletter from the producer live\b/i, type: "keynote", label: "Letter from the Producer LIVE" },
  { pattern: /\bfan festival\b.*\bkeynote\b|\bkeynote\b.*\bfan festival\b|\bfanfest\b/i, type: "keynote", label: "Fan Festival / Keynote" },
  { pattern: /\b(starlight celebration|heavensturn|valentione'?s day|little ladies'? day|hatching-?tide|make it rain|moonfire faire|the rising|all saints'? wake)\b/i, type: "event", label: "Seasonal event" },
  { pattern: /\bmoogle treasure trove\b/i, type: "event", label: "Moogle Treasure Trove" },
  { pattern: /\b(collaboration|crossover|yo-?kai watch|fall guys|maiden'?s rhapsody|nocturne for heroes|dragon quest|keybound brawler)\b/i, type: "event", label: "Collaboration event" },
  { pattern: /\bpatch\s+\d+\.\d+\b/i, type: "patch", label: "Patch announcement" },
];

/**
 * Narrows a full Lodestone HTML document down to its main article body so navbars,
 * language pickers, and footers don't pollute snippets or date matching.
 */
export function extractLodestoneBodyHtml(html: string): string {
  const detailMatch = html.match(
    /<div[^>]+class="[^"]*news__detail__wrapper[^"]*"[^>]*>([\s\S]*?)<\/div>\s*(?:<\/article>|<div[^>]+class="[^"]*(?:news__detail__footer|ldst__footer))/i,
  );
  if (detailMatch?.[1]) return detailMatch[1];

  const articleMatch = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  if (articleMatch?.[1]) return articleMatch[1];

  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (mainMatch?.[1]) return mainMatch[1];

  return html;
}

/** Decodes common HTML entities and strips markup while preserving line breaks. */
export function htmlToPlainText(html: string): string {
  const withoutScripts = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ");

  const withLineBreaks = withoutScripts
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|div|li|dd|dt|tr|h[1-6]|section|article)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  const decoded = withLineBreaks
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&rsquo;|&lsquo;/gi, "'")
    .replace(/&rdquo;|&ldquo;/gi, '"')
    .replace(/&ndash;|&mdash;/gi, "-")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number.parseInt(dec, 10)));

  return decoded
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter((line) => line.length > 0)
    .join("\n");
}

/** Extracts the first official Lodestone `/lodestone/special/...` URL linked from a topic page. */
export function extractSpecialEventUrl(html: string): string | undefined {
  const match = html.match(/https?:\/\/na\.finalfantasyxiv\.com\/lodestone\/special\/[^\s"'<>]+/i);
  if (!match) return undefined;
  return match[0].replace(/^http:\/\//i, "https://").replace(/[),.;]+$/, "");
}

export function normalizeUrl(url: string): string {
  try {
    const parsed = new URL(url.trim());
    parsed.hash = "";
    parsed.search = "";
    const pathname = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.origin.toLowerCase()}${pathname}`;
  } catch {
    return url.trim().replace(/\/+$/, "").toLowerCase();
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toIsoUtc(
  year: number,
  month: number,
  day: number,
  hour24: number,
  minute: number,
  tz: string,
  roundEnd59: boolean,
): string | null {
  const offsetHours = TZ_OFFSETS_HOURS[tz.toUpperCase()];
  if (offsetHours === undefined) return null;
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour24 < 0 || hour24 > 23 || minute < 0 || minute > 59) {
    return null;
  }

  let utcMs = Date.UTC(year, month - 1, day, hour24 - offsetHours, minute, 0, 0);
  if (!Number.isFinite(utcMs)) return null;
  if (roundEnd59 && minute === 59) {
    utcMs += 60 * 1000;
  }
  return new Date(utcMs).toISOString().replace(/\.000Z$/, "Z");
}

function parseHourMinute(hourStr: string, minuteStr: string, meridiem?: string): { hour24: number; minute: number } | null {
  const rawHour = Number.parseInt(hourStr, 10);
  const minute = Number.parseInt(minuteStr, 10);
  if (!Number.isInteger(rawHour) || !Number.isInteger(minute) || minute < 0 || minute > 59) {
    return null;
  }

  if (meridiem) {
    if (rawHour < 1 || rawHour > 12) return null;
    const isPm = meridiem.toLowerCase().startsWith("p");
    const hour24 = (rawHour % 12) + (isPm ? 12 : 0);
    return { hour24, minute };
  }

  if (rawHour < 0 || rawHour > 23) return null;
  return { hour24: rawHour, minute };
}

/**
 * Parses a single Lodestone date-time phrase into an ISO-8601 UTC string.
 * Examples:
 * - "Thursday, December 17, 2026 at 12:00 a.m. (PST)"
 * - "Dec. 31, 2026 6:59 a.m. (PST)" (rounded to 07:00 PST when `roundEnd59` is true)
 * - "Nov. 10, 2026 10:00 (GMT)"
 */
export function parseLodestoneDateTime(
  raw: string,
  options: { defaultTz?: string; roundEnd59?: boolean } = {},
): string | null {
  const cleaned = raw.replace(/\s+/g, " ").trim();
  const re =
    /(?:(?:Mon|Tue|Tues|Wed|Thu|Thur|Thurs|Fri|Sat|Sun)[a-z]*,?\s+)?([A-Za-z]+\.?)\s+(\d{1,2}),?\s+(\d{4})(?:\s+at|\s+from)?\s+(\d{1,2}):(\d{2})(?:\s*(a\.?m\.?|p\.?m\.?))?(?:\s*\(?\b(PST|PDT|GMT|UTC)\b\)?)?/i;
  const match = cleaned.match(re);
  if (!match) return null;

  const monthKey = match[1]!.replace(/\.$/, "").toLowerCase();
  const month = MONTHS[monthKey];
  if (!month) return null;

  const day = Number.parseInt(match[2]!, 10);
  const year = Number.parseInt(match[3]!, 10);
  const hm = parseHourMinute(match[4]!, match[5]!, match[6]);
  if (!hm) return null;

  const tz = (match[7] || options.defaultTz || "").toUpperCase();
  if (!tz) return null;

  return toIsoUtc(year, month, day, hm.hour24, hm.minute, tz, Boolean(options.roundEnd59));
}

/**
 * Parses a Lodestone date-time range such as:
 * - "Nov. 9, 2026 2:00 a.m. to Nov. 10, 2026 2:00 a.m. (PST)"
 * - "Dec. 1, 2026 2:00 a.m. to 6:00 a.m. (PST)"
 * - "From Thursday, December 17, 2026 at 12:00 a.m. to Thursday, December 31, 2026 at 6:59 a.m. (PST)"
 */
export function parseLodestoneDateRange(
  text: string,
  options: { roundEnd59?: boolean } = {},
): { start: string; end: string } | null {
  const normalized = text.replace(/\s+/g, " ");

  const monthToken = "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\\.?";
  const weekdayToken = "(?:(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\\s+)?";
  const timeToken = "(\\d{1,2}):(\\d{2})(?:\\s*(a\\.?m\\.?|p\\.?m\\.?))?";
  const tzToken = "(?:\\s*\\(?\\b(PST|PDT|GMT|UTC)\\b\\)?)?";

  // 1. Full start date/time to full end date/time
  const fullRangeRe = new RegExp(
    `(?:From\\s+)?${weekdayToken}(${monthToken})\\s+(\\d{1,2}),?\\s+(\\d{4})(?:\\s+at|\\s+from)?\\s+${timeToken}${tzToken}\\s*(?:to|until|-|–|—)\\s*${weekdayToken}(${monthToken})\\s+(\\d{1,2}),?\\s+(\\d{4})(?:\\s+at)?\\s+${timeToken}${tzToken}`,
    "i",
  );
  const fullMatch = normalized.match(fullRangeRe);
  if (fullMatch) {
    const startMonth = MONTHS[fullMatch[1]!.replace(/\.$/, "").toLowerCase()];
    const startDay = Number.parseInt(fullMatch[2]!, 10);
    const startYear = Number.parseInt(fullMatch[3]!, 10);
    const startHm = parseHourMinute(fullMatch[4]!, fullMatch[5]!, fullMatch[6]);
    const startTzRaw = fullMatch[7];

    const endMonth = MONTHS[fullMatch[8]!.replace(/\.$/, "").toLowerCase()];
    const endDay = Number.parseInt(fullMatch[9]!, 10);
    const endYear = Number.parseInt(fullMatch[10]!, 10);
    const endHm = parseHourMinute(fullMatch[11]!, fullMatch[12]!, fullMatch[13]);
    const endTzRaw = fullMatch[14];

    const tzStart = (startTzRaw || endTzRaw || "").toUpperCase();
    const tzEnd = (endTzRaw || startTzRaw || "").toUpperCase();

    if (startMonth && endMonth && startHm && endHm && tzStart && tzEnd) {
      const start = toIsoUtc(startYear, startMonth, startDay, startHm.hour24, startHm.minute, tzStart, false);
      const end = toIsoUtc(
        endYear,
        endMonth,
        endDay,
        endHm.hour24,
        endHm.minute,
        tzEnd,
        Boolean(options.roundEnd59),
      );
      if (start && end && Date.parse(end) > Date.parse(start)) {
        return { start, end };
      }
    }
  }

  // 2. Same-day start date/time to end time (e.g. "Dec. 1, 2026 2:00 a.m. to 6:00 a.m. (PST)")
  const sameDayRe = new RegExp(
    `(?:From\\s+)?${weekdayToken}(${monthToken})\\s+(\\d{1,2}),?\\s+(\\d{4})(?:\\s+at|\\s+from)?\\s+${timeToken}${tzToken}\\s*(?:to|until|-|–|—)\\s*${timeToken}${tzToken}`,
    "i",
  );
  const sameDayMatch = normalized.match(sameDayRe);
  if (sameDayMatch) {
    const month = MONTHS[sameDayMatch[1]!.replace(/\.$/, "").toLowerCase()];
    const day = Number.parseInt(sameDayMatch[2]!, 10);
    const year = Number.parseInt(sameDayMatch[3]!, 10);
    const startHm = parseHourMinute(sameDayMatch[4]!, sameDayMatch[5]!, sameDayMatch[6]);
    const startTzRaw = sameDayMatch[7];
    const endHm = parseHourMinute(sameDayMatch[8]!, sameDayMatch[9]!, sameDayMatch[10]);
    const endTzRaw = sameDayMatch[11];

    const tzStart = (startTzRaw || endTzRaw || "").toUpperCase();
    const tzEnd = (endTzRaw || startTzRaw || "").toUpperCase();

    if (month && startHm && endHm && tzStart && tzEnd) {
      const start = toIsoUtc(year, month, day, startHm.hour24, startHm.minute, tzStart, false);
      const end = toIsoUtc(year, month, day, endHm.hour24, endHm.minute, tzEnd, Boolean(options.roundEnd59));
      if (start && end && Date.parse(end) > Date.parse(start)) {
        return { start, end };
      }
    }
  }

  return null;
}

/**
 * Parses an official Lodestone All Worlds Maintenance notice.
 * Returns `null` for non-All-Worlds notices (single world, Mog Station, Companion App, etc.)
 * or when no valid `[Date & Time]` range can be extracted.
 */
export function parseMaintenancePost(post: {
  title: string;
  url: string;
  bodyText: string;
}): ParsedMaintenance | null {
  const title = post.title.trim();
  if (!/^all worlds(?:\s+emergency)?\s+maintenance\b/i.test(title)) {
    return null;
  }
  if (/\b(mog station|online store|companion app|lodestone maintenance|online store)\b/i.test(title)) {
    return null;
  }

  // Narrow to the [Date & Time] section if present to avoid grabbing unrelated dates.
  const dateSectionMatch = post.bodyText.match(/\[Date\s*&\s*Time\]([\s\S]*?)(?:\[(?:Affected|Details|Target)|$)/i);
  const searchText = dateSectionMatch ? dateSectionMatch[1]! : post.bodyText;

  const range = parseLodestoneDateRange(searchText, { roundEnd59: false });
  if (!range) return null;

  const combined = `${title}\n${post.bodyText}`;
  const mentionsPatch = /\bpatch\s+\d+\.\d+[a-z]?\b/i.test(combined);
  const isHotfix = /\bhotfix(?:es)?\b/i.test(combined);
  const isPatchMaintenance = mentionsPatch && !isHotfix;

  return {
    start: range.start,
    end: range.end,
    isPatchMaintenance,
    title,
    url: post.url,
  };
}

/** Classifies a Lodestone topic title to skip obvious noise and surface relevant countdown candidates. */
export function classifyLodestoneTopic(title: string): TopicClassification {
  const trimmed = title.trim();

  for (const rule of SKIP_TOPIC_PATTERNS) {
    if (rule.pattern.test(trimmed)) {
      return { action: "skip", reason: rule.reason };
    }
  }

  for (const rule of CANDIDATE_TOPIC_RULES) {
    if (rule.pattern.test(trimmed)) {
      return {
        action: "candidate",
        suggestedType: rule.type,
        reason: `Matched ${rule.label}`,
      };
    }
  }

  return { action: "skip", reason: "Does not match known countdown categories" };
}

function cleanEventTitleAndSlug(
  rawTitle: string,
  startIso: string,
): { title: string; id: string } {
  const year = startIso.slice(0, 4);
  const yearMonth = startIso.slice(0, 7);

  for (const canonical of CANONICAL_EVENT_NAMES) {
    if (canonical.pattern.test(rawTitle)) {
      const suffix = canonical.monthly ? yearMonth : year;
      return {
        title: canonical.title,
        id: `${canonical.slug}-${suffix}`,
      };
    }
  }

  const cleaned = rawTitle
    .replace(/\s*[-–—|:]\s*(?:now live|begins|starts|returns|event|special site).*$/i, "")
    .replace(/\s+(?:begins|starts|returns|now live|event begins)\b.*$/i, "")
    .replace(/[!]+$/, "")
    .trim();

  const title = cleaned.length > 0 ? cleaned : rawTitle.trim();
  const baseSlug = slugify(title) || "event";
  return {
    title,
    id: `${baseSlug}-${year}`,
  };
}

/**
 * Attempts deterministic extraction of a timed seasonal / Moogle / collaboration event
 * from its Lodestone topic page (and optional linked `/lodestone/special/...` page).
 */
export function parseEventPost(post: {
  title: string;
  url: string;
  bodyText: string;
  specialUrl?: string;
  specialBodyText?: string;
}): CountdownItemJson | null {
  const classification = classifyLodestoneTopic(post.title);
  if (classification.action !== "candidate" || classification.suggestedType !== "event") {
    return null;
  }

  // Prefer special page body text when available since it carries the official schedule box.
  const sources = [post.specialBodyText, post.bodyText].filter((s): s is string => Boolean(s && s.trim()));
  let range: { start: string; end: string } | null = null;
  for (const src of sources) {
    range = parseLodestoneDateRange(src, { roundEnd59: true });
    if (range) break;
  }
  if (!range) return null;

  const { title, id } = cleanEventTitleAndSlug(post.title, range.start);
  const preferredUrl = post.specialUrl || post.url;

  return {
    id,
    title,
    type: "event",
    url: preferredUrl,
    start: range.start,
    end: range.end,
  };
}

function sortCountdowns(items: CountdownItemJson[]): CountdownItemJson[] {
  const groupRank = (type: CountdownType) => (type === "patch" ? 1 : 0);
  const sortTime = (item: CountdownItemJson) => {
    const primary = item.type === "patch" ? item.start : item.end ?? item.start;
    return primary ? Date.parse(primary) : Number.MAX_SAFE_INTEGER;
  };

  return [...items].sort((a, b) => {
    const groupDiff = groupRank(a.type) - groupRank(b.type);
    if (groupDiff !== 0) return groupDiff;
    const timeDiff = sortTime(a) - sortTime(b);
    if (timeDiff !== 0) return timeDiff;
    return a.id.localeCompare(b.id);
  });
}

function extractSnippet(text: string, maxLen = 220): string | undefined {
  const compact = text.replace(/\s+/g, " ").trim();
  if (!compact) return undefined;
  return compact.length <= maxLen ? compact : `${compact.slice(0, maxLen - 1).trimEnd()}…`;
}

function normalizeTitleKey(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/**
 * Deterministically reconciles fetched Lodestone posts against the current `countdowns.json`.
 */
export function reconcileCountdowns(
  current: CountdownsFile,
  posts: FetchedCandidatePost[],
  now: Date = new Date(),
): ReconcileResult {
  const nowMs = now.getTime();
  const ignoredSet = new Set(current.ignoredUrls.map(normalizeUrl));

  // 1. Prune countdowns whose end timestamp is more than 48 hours in the past
  const keptCountdowns: CountdownItemJson[] = [];
  const removed: CountdownItemJson[] = [];
  for (const item of current.countdowns) {
    if (item.end && Date.parse(item.end) < nowMs - PRUNE_GRACE_MS) {
      removed.push(item);
    } else {
      keptCountdowns.push({ ...item });
    }
  }

  // Track existing URLs and titles for deduplication
  const existingUrls = new Set<string>();
  const existingIds = new Set<string>();
  for (const item of keptCountdowns) {
    existingIds.add(item.id);
    if (item.url) existingUrls.add(normalizeUrl(item.url));
  }

  // Keep valid, non-stale pendingReview items
  const keptPending: PendingReviewItem[] = [];
  const removedPendingReview: PendingReviewItem[] = [];
  const pendingUrls = new Set<string>();
  for (const item of current.pendingReview) {
    const norm = normalizeUrl(item.url);
    const isStale = Date.parse(item.publishedAt) < nowMs - PENDING_MAX_AGE_MS;
    if (ignoredSet.has(norm) || existingUrls.has(norm) || isStale) {
      removedPendingReview.push(item);
    } else {
      keptPending.push(item);
      pendingUrls.add(norm);
    }
  }

  // 2. Process All Worlds Maintenance posts (pick the latest relevant window)
  let nextMaintenance: MaintenanceWindowJson = { ...current.maintenance };
  let maintenanceUpdated: ReconcileChangeSummary["maintenanceUpdated"] = null;

  const parsedMaintenances = posts
    .filter((p) => p.kind === "maintenance" && !ignoredSet.has(normalizeUrl(p.url)))
    .map((p) => parseMaintenancePost(p))
    .filter((m): m is ParsedMaintenance => m !== null)
    .filter((m) => Date.parse(m.end) >= nowMs - PRUNE_GRACE_MS)
    .sort((a, b) => Date.parse(b.start) - Date.parse(a.start));

  const newestMaint = parsedMaintenances[0];
  if (
    newestMaint &&
    (newestMaint.start !== current.maintenance.start || newestMaint.end !== current.maintenance.end) &&
    Date.parse(newestMaint.start) >= Date.parse(current.maintenance.start)
  ) {
    const candidateMaint: MaintenanceWindowJson = {
      updated: !newestMaint.isPatchMaintenance,
      start: newestMaint.start,
      end: newestMaint.end,
    };
    maintenanceUpdated = { before: { ...current.maintenance }, after: candidateMaint };
    nextMaintenance = candidateMaint;
  }

  // 3. Process Lodestone topic posts
  const added: CountdownItemJson[] = [];
  const updated: Array<{ before: CountdownItemJson; after: CountdownItemJson }> = [];
  const addedPendingReview: PendingReviewItem[] = [];

  for (const post of posts) {
    if (post.kind !== "topic") continue;

    const normUrl = normalizeUrl(post.url);
    const normSpecialUrl = post.specialUrl ? normalizeUrl(post.specialUrl) : null;
    if (ignoredSet.has(normUrl) || (normSpecialUrl && ignoredSet.has(normSpecialUrl))) {
      continue;
    }
    if (existingUrls.has(normUrl) || (normSpecialUrl && existingUrls.has(normSpecialUrl))) {
      continue;
    }

    const classification = classifyLodestoneTopic(post.title);
    if (classification.action === "skip") continue;

    // Avoid duplicating an already-tracked active/upcoming event with the same canonical title
    const parsedEvent = parseEventPost(post);
    if (parsedEvent) {
      // Skip already-expired events
      if (parsedEvent.end && Date.parse(parsedEvent.end) < nowMs - PRUNE_GRACE_MS) {
        continue;
      }

      const duplicateByTitleOrId = keptCountdowns.find(
        (existing) =>
          existing.id === parsedEvent.id ||
          (existing.type === parsedEvent.type &&
            normalizeTitleKey(existing.title) === normalizeTitleKey(parsedEvent.title) &&
            existing.start &&
            parsedEvent.start &&
            Math.abs(Date.parse(existing.start) - Date.parse(parsedEvent.start)) < 45 * 24 * 60 * 60 * 1000),
      );

      if (duplicateByTitleOrId) {
        // Already tracked (e.g. via topic URL vs special URL)
        continue;
      }

      // Ensure unique slug ID
      let finalId = parsedEvent.id;
      let counter = 2;
      while (existingIds.has(finalId)) {
        finalId = `${parsedEvent.id}-${counter++}`;
      }
      const finalItem: CountdownItemJson = { ...parsedEvent, id: finalId };
      keptCountdowns.push(finalItem);
      existingIds.add(finalId);
      if (finalItem.url) existingUrls.add(normalizeUrl(finalItem.url));
      existingUrls.add(normUrl);
      added.push(finalItem);
      continue;
    }

    // Couldn't deterministically parse — check if it matches an already-tracked item by title before flagging as "maybe"
    const cleanPostTitle = normalizeTitleKey(post.title);
    const alreadyTrackedByTitle = keptCountdowns.some((existing) => {
      const existingKey = normalizeTitleKey(existing.title);
      return existingKey.length >= 6 && cleanPostTitle.includes(existingKey);
    });
    if (alreadyTrackedByTitle) {
      continue;
    }

    if (!pendingUrls.has(normUrl)) {
      const pending: PendingReviewItem = {
        title: post.title.trim(),
        url: post.url,
        publishedAt: post.publishedAt,
        suggestedType: classification.suggestedType ?? "event",
        reason: `${classification.reason} — could not automatically parse exact start/end timestamps`,
        snippet: extractSnippet(post.description || post.specialBodyText || post.bodyText || ""),
      };
      keptPending.push(pending);
      pendingUrls.add(normUrl);
      addedPendingReview.push(pending);
    }
  }

  const sortedCountdowns = sortCountdowns(keptCountdowns);
  const countdownsChanged =
    JSON.stringify(sortedCountdowns) !== JSON.stringify(current.countdowns);
  const nextLatestCountdownID = countdownsChanged
    ? current.latestCountdownID + 1
    : current.latestCountdownID;

  const next: CountdownsFile = CountdownsFileSchema.parse({
    maintenance: nextMaintenance,
    latestCountdownID: nextLatestCountdownID,
    countdowns: sortedCountdowns,
    pendingReview: keptPending,
    ignoredUrls: current.ignoredUrls,
  });

  const fileChanged = JSON.stringify(next) !== JSON.stringify(current);

  return {
    next,
    summary: {
      added,
      updated,
      removed,
      maintenanceUpdated,
      addedPendingReview,
      removedPendingReview,
      countdownsChanged,
      fileChanged,
    },
  };
}

/** Formats a clear Markdown PR body summarizing automated changes and pending "maybe" items. */
export function formatPrSummary(summary: ReconcileChangeSummary, options: { llmUsed?: boolean } = {}): string {
  const lines: string[] = [
    "Automated countdowns check from official FFXIV Lodestone feeds (`npm run countdowns:update`).",
    "",
  ];

  if (summary.maintenanceUpdated) {
    const { after } = summary.maintenanceUpdated;
    lines.push("## World maintenance");
    lines.push("");
    lines.push(`- **Window (UTC):** \`${after.start}\` → \`${after.end}\``);
    lines.push(`- **\`maintenance.updated\`:** \`${String(after.updated)}\``);
    if (!after.updated) {
      lines.push(
        "- [ ] Flip `maintenance.updated` back to `true` after XIV ToDo's game data is updated for this patch.",
      );
    }
    lines.push("");
  }

  if (summary.added.length > 0) {
    lines.push("## Added countdowns");
    lines.push("");
    lines.push("| Title | Type | Start (UTC) | End (UTC) | Source |");
    lines.push("|---|---|---|---|---|");
    for (const item of summary.added) {
      const link = item.url ? `[Lodestone](${item.url})` : "—";
      lines.push(`| ${item.title} | \`${item.type}\` | \`${item.start ?? "—"}\` | \`${item.end ?? "—"}\` | ${link} |`);
    }
    lines.push("");
  }

  if (summary.removed.length > 0) {
    lines.push("## Pruned expired countdowns");
    lines.push("");
    for (const item of summary.removed) {
      lines.push(`- ~~${item.title}~~ (\`${item.id}\`, ended \`${item.end ?? "—"}\`)`);
    }
    lines.push("");
  }

  if (summary.addedPendingReview.length > 0) {
    lines.push("## Maybe — needs manual review");
    lines.push("");
    lines.push(
      "These Lodestone posts matched countdown keywords but couldn't be parsed automatically. To handle each one in this PR:",
    );
    lines.push("- **If it is a countdown:** move it from `pendingReview` into `countdowns` with exact ISO UTC dates (and bump `latestCountdownID` if not already bumped).");
    lines.push("- **If it is not a countdown:** move its URL from `pendingReview` into `ignoredUrls` so it isn't proposed again.");
    lines.push("");
    for (const item of summary.addedPendingReview) {
      lines.push(`- **[${item.title}](${item.url})** (suggested \`${item.suggestedType}\`) — ${item.reason}`);
      if (item.snippet) {
        lines.push(`  > ${item.snippet}`);
      }
    }
    lines.push("");
  }

  lines.push("## Verification");
  lines.push("");
  lines.push(`- Extraction mode: ${options.llmUsed ? "Deterministic + Gemini structured extraction" : "Deterministic only (`GEMINI_API_KEY` not configured)"}`);
  lines.push("- Validated with `CountdownsFileSchema`, `npm run lint`, `npm run typecheck`, and `npm run test`.");

  return `${lines.join("\n")}\n`;
}
