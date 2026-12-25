import { parseHTML } from "linkedom/worker";
import { selectors } from "../selectors.js";
import {
  ExploratoryLevelsSchema,
  IncompleteScrapeError,
  SelectorMismatchError,
  type ExploratoryLevels,
} from "../types.js";

const MIN_EXPECTED_STANDARD_JOB_ROWS = 30;

function parsePositiveLevel(raw: string | null | undefined): number | undefined {
  const trimmed = raw?.trim() ?? "";
  if (!trimmed || trimmed === "-") return undefined;
  const level = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(level) || level <= 0) return undefined;
  return level;
}

/**
 * Parses exploratory mission levels (Eureka Elemental Level, Bozja Resistance Rank,
 * and Occult Crescent Knowledge Level) from Lodestone's `/class_job/` page.
 *
 * Exploratory blocks are only rendered by Lodestone once a character has unlocked that
 * zone, so missing exploratory blocks return `{}` rather than throwing. Structural
 * integrity is verified via the standard Class/Job list so truncated 200 responses
 * still fail closed.
 */
export function parseClassJobHtml(html: string): ExploratoryLevels {
  const { document } = parseHTML(html);
  const profileSel = selectors.profile;
  const sel = selectors.classJob;

  const name = document.querySelector(profileSel.name)?.textContent?.trim() ?? "";
  if (!name) {
    throw new IncompleteScrapeError("classJob", `missing character name (${profileSel.name})`);
  }

  const standardJobs = document.querySelectorAll(sel.standardJobItem);
  if (standardJobs.length < MIN_EXPECTED_STANDARD_JOB_ROWS) {
    throw new SelectorMismatchError(
      "classJob",
      sel.standardJobItem,
      `expected >=${MIN_EXPECTED_STANDARD_JOB_ROWS} standard job rows on /class_job/, got ${standardJobs.length}`,
    );
  }

  const result: ExploratoryLevels = {};
  const blocks = [...document.querySelectorAll(sel.exploratoryBlock)];

  for (const block of blocks) {
    const level = parsePositiveLevel(block.querySelector(sel.exploratoryLevel)?.textContent);
    if (level === undefined) continue;

    const label = block.querySelector(sel.exploratoryName)?.textContent?.trim().toLowerCase() ?? "";

    if (block.querySelector(sel.eurekaIcon) || label === "elemental level") {
      result.eureka = level;
    } else if (block.querySelector(sel.bozjaIcon) || label === "resistance rank") {
      result.bozja = level;
    } else if (block.querySelector(sel.occultCrescentIcon) || label === "knowledge level") {
      result.occultCrescent = level;
    }
  }

  return ExploratoryLevelsSchema.parse(result);
}
