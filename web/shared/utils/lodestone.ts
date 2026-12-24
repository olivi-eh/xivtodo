import { LodestoneIdSchema } from "../schemas/characters";

const LODESTONE_HOST_PATTERN = /^(?:[a-z]{2}\.)?finalfantasyxiv\.com$/i;
const CHARACTER_PATH_PATTERN = /^\/lodestone\/character\/(\d+)(?:\/|$)/i;

/**
 * Returns the regional Lodestone base URL matching the active UI locale.
 */
export function getLodestoneBaseUrl(locale: string): string {
  switch (locale.toLowerCase().split("-")[0]) {
    case "ja":
      return "https://jp.finalfantasyxiv.com/lodestone/";
    case "de":
      return "https://de.finalfantasyxiv.com/lodestone/";
    case "fr":
      return "https://fr.finalfantasyxiv.com/lodestone/";
    default:
      return "https://na.finalfantasyxiv.com/lodestone/";
  }
}

export function getLodestoneCharacterUrl(lodestoneId: number, locale: string): string {
  return `${getLodestoneBaseUrl(locale)}character/${lodestoneId}/`;
}

export function getLodestoneAccountSettingsUrl(locale: string): string {
  return `${getLodestoneBaseUrl(locale)}my/setting/account/`;
}

/**
 * Parses either a raw numeric Lodestone character ID or a regional Lodestone character profile URL.
 * Returns null if the input is malformed or outside valid integer bounds.
 */
export function parseLodestoneCharacterId(rawInput: string): number | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  let candidate: string | null = null;

  if (/^\d+$/.test(trimmed)) {
    candidate = trimmed;
  } else {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(withProtocol);
      if (!LODESTONE_HOST_PATTERN.test(parsed.hostname)) {
        return null;
      }
      const match = parsed.pathname.match(CHARACTER_PATH_PATTERN);
      if (match?.[1]) {
        candidate = match[1];
      }
    } catch {
      return null;
    }
  }

  if (!candidate) return null;
  const numeric = Number(candidate);
  const validation = LodestoneIdSchema.safeParse(numeric);
  return validation.success ? validation.data : null;
}
