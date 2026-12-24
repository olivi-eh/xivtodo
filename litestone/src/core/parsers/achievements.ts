import { parseHTML } from "linkedom/worker";
import { selectors } from "../selectors.js";
import {
  IncompleteScrapeError,
  ScrapedAchievementsSchema,
  SelectorMismatchError,
  type ScrapedAchievements,
} from "../types.js";

/** Achievement #789 ("Complete 10 unique quests.") is used to derive PlayingSince. */
export const PLAYING_SINCE_ACHIEVEMENT_ID = "789";

export interface ParsedAchievementPage {
  private: boolean;
  totalAchievements: number;
  totalAchievementPoints: number;
  totalPages: number;
  entries: Array<{ id: string; timestamp: number }>;
}

function parseIntWithCommas(raw: string): number {
  return Number.parseInt(raw.replaceAll(",", ""), 10);
}

export function parseAchievementPageHtml(html: string, status: number, isFirstPage: boolean): ParsedAchievementPage {
  const { document } = parseHTML(html);
  const sel = selectors.achievements;

  if (status === 403) {
    return {
      private: true,
      totalAchievements: 0,
      totalAchievementPoints: 0,
      totalPages: 0,
      entries: [],
    };
  }

  const privateText = document.querySelector(sel.privateMarker)?.textContent?.trim() ?? "";
  if (privateText && /permission|private/i.test(privateText)) {
    return {
      private: true,
      totalAchievements: 0,
      totalAchievementPoints: 0,
      totalPages: 0,
      entries: [],
    };
  }

  const totalCountRaw = document.querySelector(sel.totalCount)?.textContent?.trim() ?? "";
  const totalCountMatch = new RegExp(sel.totalCountRegex, "i").exec(totalCountRaw);
  const totalPointsRaw = document.querySelector(sel.totalPoints)?.textContent?.trim() ?? "";

  if (isFirstPage && (!totalCountMatch?.[1] || !totalPointsRaw)) {
    // Missing header summary on a 200 response: either throttled/truncated page or selector drift
    throw new IncompleteScrapeError(
      "achievements",
      `missing total header on page 1 (parts__total="${totalCountRaw}", points="${totalPointsRaw}")`,
    );
  }

  const totalAchievements = totalCountMatch?.[1] ? parseIntWithCommas(totalCountMatch[1]) : 0;
  const totalAchievementPoints = totalPointsRaw ? parseIntWithCommas(totalPointsRaw) : 0;

  let totalPages = 1;
  const pagerRaw = document.querySelector(sel.pagerCurrent)?.textContent?.trim() ?? "";
  if (pagerRaw) {
    const pagerMatch = new RegExp(sel.pagerRegex, "i").exec(pagerRaw);
    if (pagerMatch?.[1]) {
      totalPages = Math.max(1, Number.parseInt(pagerMatch[1], 10));
    }
  } else if (totalAchievements > 50) {
    totalPages = Math.ceil(totalAchievements / 50);
  }

  const idRegex = new RegExp(sel.detailIdRegex);
  const strftimeRegex = new RegExp(sel.strftimeRegex);

  const entryEls = [...document.querySelectorAll(sel.entry)];
  const entries: Array<{ id: string; timestamp: number }> = [];

  for (const el of entryEls) {
    const href = el.getAttribute("href") ?? "";
    const idMatch = idRegex.exec(href);
    if (!idMatch?.[1]) {
      throw new SelectorMismatchError("achievements", sel.entry, `could not extract achievement ID from href "${href}"`);
    }

    const scriptText = el.querySelector(sel.timeScript)?.textContent ?? "";
    const tsMatch = strftimeRegex.exec(scriptText);
    if (!tsMatch?.[1]) {
      throw new SelectorMismatchError(
        "achievements",
        sel.timeScript,
        `could not extract timestamp for achievement ${idMatch[1]}`,
      );
    }

    entries.push({
      id: idMatch[1],
      timestamp: Number.parseInt(tsMatch[1], 10),
    });
  }

  if (entries.length === 0 && (isFirstPage ? totalAchievements > 0 : true)) {
    throw new IncompleteScrapeError("achievements", "page returned 0 achievement entries");
  }

  return {
    private: false,
    totalAchievements,
    totalAchievementPoints,
    totalPages,
    entries,
  };
}

export function assembleAchievements(
  firstPage: ParsedAchievementPage,
  allEntries: Array<{ id: string; timestamp: number }>,
): ScrapedAchievements {
  if (firstPage.private) {
    return ScrapedAchievementsSchema.parse({
      private: true,
      totalAchievements: 0,
      totalAchievementPoints: 0,
      achievements: {},
      playingSince: null,
    });
  }

  const achievements: Record<string, number> = {};
  for (const entry of allEntries) {
    achievements[entry.id] = entry.timestamp;
  }

  const scrapedCount = Object.keys(achievements).length;
  // Completeness invariant from v1 commit 0e2827e: never accept fewer than reported total
  if (firstPage.totalAchievements === 0 || scrapedCount < firstPage.totalAchievements) {
    throw new IncompleteScrapeError(
      "achievements",
      `scraped ${scrapedCount} of ${firstPage.totalAchievements} achievements`,
    );
  }

  return ScrapedAchievementsSchema.parse({
    private: false,
    totalAchievements: firstPage.totalAchievements,
    totalAchievementPoints: firstPage.totalAchievementPoints,
    achievements,
    playingSince: achievements[PLAYING_SINCE_ACHIEVEMENT_ID] ?? null,
  });
}
