import { parseHTML } from "linkedom/worker";
import { selectors } from "../selectors.js";
import {
  resolveGender,
  resolveGrandCompany,
  resolveGuardianId,
  resolveJobId,
  resolveRaceId,
  resolveTownId,
  resolveTribeId,
} from "../lookups.js";
import {
  IncompleteScrapeError,
  ScrapedCharacterProfileSchema,
  SelectorMismatchError,
  type ScrapedCharacterProfile,
} from "../types.js";

export interface ParsedProfilePage {
  profile: ScrapedCharacterProfile;
  jobLevels: Record<string, number>;
}

const MIN_EXPECTED_JOB_ROWS = 30;

function decodeBasicEntities(value: string): string {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&#39;", "'")
    .replaceAll("&apos;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function parseRaceClanGender(innerHtml: string): {
  raceId: number | null;
  tribeId: number | null;
  gender: 0 | 1 | 2;
} {
  // Format: "Miqo'te<br>Seeker of the Sun / ♂"
  const parts = innerHtml.split(/<br\s*\/?>/i).map((p) => decodeBasicEntities(p.replace(/<[^>]+>/g, "")).trim());
  const raceText = parts[0] ?? "";
  const clanGenderText = parts[1] ?? "";
  const [tribeText = "", genderSymbol = ""] = clanGenderText.split("/").map((p) => p.trim());

  return {
    raceId: resolveRaceId(raceText),
    tribeId: resolveTribeId(tribeText),
    gender: resolveGender(genderSymbol),
  };
}

export function parseProfileHtml(characterId: number, html: string): ParsedProfilePage {
  const { document } = parseHTML(html);
  const sel = selectors.profile;

  const name = document.querySelector(sel.name)?.textContent?.trim() ?? "";
  if (!name) {
    // Lodestone throttling returns 200 with truncated HTML missing the character header
    throw new IncompleteScrapeError("profile", `missing character name (${sel.name})`);
  }

  const worldRaw = document.querySelector(sel.world)?.textContent?.trim() ?? "";
  const worldMatch = new RegExp(sel.worldRegex).exec(worldRaw);
  if (!worldMatch?.[1] || !worldMatch[2]) {
    throw new SelectorMismatchError("profile", sel.world, `could not parse world/DC from "${worldRaw}"`);
  }
  const world = worldMatch[1].trim();
  const dc = worldMatch[2].trim();

  const avatar = document.querySelector(sel.avatar)?.getAttribute("src")?.trim() ?? "";
  if (!avatar) {
    throw new SelectorMismatchError("profile", sel.avatar, "missing avatar src");
  }

  const portrait =
    document.querySelector(sel.portraitLink)?.getAttribute("href")?.trim() ||
    document.querySelector(sel.portraitImg)?.getAttribute("src")?.trim() ||
    "";
  if (!portrait) {
    throw new SelectorMismatchError("profile", sel.portraitLink, "missing portrait url");
  }

  const rawBio = document.querySelector(sel.bio)?.textContent?.trim() ?? "";
  const bio = rawBio === "-" ? "" : rawBio;

  // Match v1's CharacterProfilePrivate: active class/job icon is omitted when profile details are private
  const profilePublic = Boolean(document.querySelector(sel.activeClassJobMarker));

  let raceId: number | null = null;
  let tribeId: number | null = null;
  let gender: 0 | 1 | 2 = 0;
  let nameday = "";
  let guardianId: number | null = null;
  let townId: number | null = null;
  let grandCompanyId: number | null = null;
  let grandCompanyRankId: number | null = null;

  const blocks = [...document.querySelectorAll(sel.profileBlock)];
  if (profilePublic && blocks.length === 0) {
    throw new SelectorMismatchError("profile", sel.profileBlock, "expected character-block elements on public profile");
  }

  for (const block of blocks) {
    const title = block.querySelector(sel.profileBlockTitle)?.textContent?.trim() ?? "";
    const valueEl = block.querySelector(sel.profileBlockName);
    const valueText = valueEl?.textContent?.trim() ?? "";

    if (title === "Race/Clan/Gender" && valueEl) {
      const parsed = parseRaceClanGender(valueEl.innerHTML);
      raceId = parsed.raceId;
      tribeId = parsed.tribeId;
      gender = parsed.gender;
    } else if (title === "Nameday") {
      nameday = block.querySelector(sel.profileBlockBirth)?.textContent?.trim() ?? "";
      guardianId = resolveGuardianId(valueText);
    } else if (title === "City-state") {
      townId = resolveTownId(valueText);
    } else if (title === "Grand Company") {
      const gc = resolveGrandCompany(valueText);
      grandCompanyId = gc.grandCompanyId;
      grandCompanyRankId = gc.grandCompanyRankId;
    }
  }

  if (profilePublic) {
    if (raceId === null || tribeId === null) {
      throw new SelectorMismatchError(
        "profile",
        sel.profileBlockName,
        `failed to resolve race/tribe on public profile (raceId=${raceId}, tribeId=${tribeId})`,
      );
    }
    if (guardianId === null || townId === null) {
      throw new SelectorMismatchError(
        "profile",
        sel.profileBlockName,
        `failed to resolve guardian/town on public profile (guardianId=${guardianId}, townId=${townId})`,
      );
    }
  } else {
    // Match v1 commit 590d9df: clear private-only lookups when profile is hidden
    guardianId = null;
    townId = null;
  }

  let freeCompanyId: string | null = null;
  let freeCompanyName: string | null = null;
  const fcLink = document.querySelector(sel.freeCompanyLink);
  if (fcLink) {
    const fcHref = fcLink.getAttribute("href") ?? "";
    const fcIdMatch = new RegExp(sel.freeCompanyIdRegex).exec(fcHref);
    const fcNameText = fcLink.textContent?.trim() ?? "";
    if (fcNameText) {
      freeCompanyName = fcNameText;
      freeCompanyId = fcIdMatch?.[1] ?? null;
    }
  }

  // Parse all 34 ClassJobs directly from the profile page's .character__level__list
  const jobLevels: Record<string, number> = {};
  if (profilePublic) {
    const jobItems = [...document.querySelectorAll(sel.jobLevelItem)];
    if (jobItems.length < MIN_EXPECTED_JOB_ROWS) {
      throw new SelectorMismatchError(
        "profile",
        sel.jobLevelItem,
        `expected >=${MIN_EXPECTED_JOB_ROWS} job rows on public profile, got ${jobItems.length}`,
      );
    }

    for (const item of jobItems) {
      const tooltip = item.querySelector("img")?.getAttribute("data-tooltip")?.trim() ?? "";
      const levelText = item.textContent?.trim() ?? "";
      if (!levelText || levelText === "-") continue;
      const level = Number.parseInt(levelText, 10);
      if (!Number.isFinite(level) || level <= 0) continue;

      const jobId = resolveJobId(tooltip);
      if (jobId === null) {
        throw new SelectorMismatchError("profile", sel.jobLevelItem, `unknown job tooltip "${tooltip}"`);
      }
      jobLevels[String(jobId)] = level;
    }

    if (Object.keys(jobLevels).length === 0) {
      throw new IncompleteScrapeError("profile", "public profile had zero leveled jobs");
    }
  }

  const profile = ScrapedCharacterProfileSchema.parse({
    lodestoneId: characterId,
    name,
    world,
    dc,
    avatar,
    portrait,
    bio,
    profilePublic,
    raceId,
    tribeId,
    gender,
    nameday,
    guardianId,
    townId,
    freeCompanyId,
    freeCompanyName,
    grandCompanyId,
    grandCompanyRankId,
  });

  return { profile, jobLevels };
}
