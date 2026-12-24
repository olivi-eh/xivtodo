import { selectors } from "./selectors.js";
import {
  CharacterNotFoundError,
  LodestoneFetchError,
  LodestoneMaintenanceError,
} from "./types.js";

export type FetchImpl = typeof fetch;

export interface FetchHtmlOptions {
  mobile?: boolean;
  /** Allow HTTP 403 to be returned instead of throwing (used for private achievement checks). */
  allowForbidden?: boolean;
  /** Keep inline `<script>` tags containing `ldst_strftime` (needed for achievement timestamps). */
  keepTimestampScripts?: boolean;
  /** Character ID for 404 error attribution. */
  characterId?: number;
}

export interface FetchHtmlResult {
  status: number;
  html: string;
  rawBytes: number;
}

/**
 * Strips non-essential HTML sections (<head>, <style>, <svg>, and scripts) before passing to
 * linkedom/worker, keeping memory usage minimal inside Workers' 128 MB isolate limit.
 */
export function stripNonEssentialHtml(html: string, keepTimestampScripts = false): string {
  let cleaned = html
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  if (keepTimestampScripts) {
    cleaned = cleaned.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (match, body: string) =>
      body.includes("ldst_strftime") ? match : "",
    );
  } else {
    cleaned = cleaned.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  }

  return cleaned;
}

function parseRetryAfterMs(header: string | null): number | undefined {
  if (!header) return undefined;
  const seconds = Number(header);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.round(seconds * 1000);
  }
  const dateMs = Date.parse(header);
  if (!Number.isNaN(dateMs)) {
    return Math.max(0, dateMs - Date.now());
  }
  return undefined;
}

function isMaintenanceHtml(html: string): boolean {
  return (
    /<title[^>]*>[^<]*maintenance[^<]*<\/title>/i.test(html) ||
    /class="[^"]*\bmaintenance\b[^"]*"/i.test(html)
  );
}

export class LodestoneFetcher {
  readonly baseUrl: string;
  private readonly fetchImpl: FetchImpl;
  private readonly timeoutMs: number;

  constructor(options: { baseUrl?: string; fetchImpl?: FetchImpl; timeoutMs?: number } = {}) {
    this.baseUrl = (options.baseUrl ?? "https://na.finalfantasyxiv.com").replace(/\/+$/, "");
    // Wrap global fetch so invoking this.fetchImpl never passes the LodestoneFetcher instance as `this` (workerd Illegal invocation)
    this.fetchImpl = options.fetchImpl ?? ((input, init) => fetch(input, init));
    this.timeoutMs = options.timeoutMs ?? 15_000;
  }

  async fetchHtml(path: string, options: FetchHtmlOptions = {}): Promise<FetchHtmlResult> {
    const url = `${this.baseUrl}${path}`;
    const userAgent = options.mobile ? selectors.userAgents.mobile : selectors.userAgents.desktop;

    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        method: "GET",
        headers: {
          "User-Agent": userAgent,
          Accept: "text/html,application/xhtml+xml",
          "Accept-Language": "en-US,en;q=0.9",
        },
        signal: AbortSignal.timeout(this.timeoutMs),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new LodestoneFetchError(`Network error fetching ${path}: ${message}`);
    }

    if (response.status === 404) {
      // Cancel body to release socket cleanly
      await response.body?.cancel();
      if (options.characterId !== undefined) {
        throw new CharacterNotFoundError(options.characterId);
      }
      throw new LodestoneFetchError(`Not found: ${path}`, 404);
    }

    if (response.status === 429) {
      await response.body?.cancel();
      const retryAfterMs = parseRetryAfterMs(response.headers.get("Retry-After"));
      throw new LodestoneFetchError(`Rate limited (429) fetching ${path}`, 429, retryAfterMs);
    }

    if (response.status === 503) {
      await response.body?.cancel();
      throw new LodestoneMaintenanceError(`Lodestone returned 503 for ${path}`);
    }

    if (response.status === 403 && options.allowForbidden) {
      const rawHtml = await response.text();
      return {
        status: 403,
        html: stripNonEssentialHtml(rawHtml, false),
        rawBytes: rawHtml.length,
      };
    }

    if (!response.ok) {
      await response.body?.cancel();
      throw new LodestoneFetchError(`Unexpected HTTP ${response.status} fetching ${path}`, response.status);
    }

    const rawHtml = await response.text();
    if (isMaintenanceHtml(rawHtml)) {
      throw new LodestoneMaintenanceError(`Lodestone maintenance page returned for ${path}`);
    }

    return {
      status: response.status,
      html: stripNonEssentialHtml(rawHtml, options.keepTimestampScripts ?? false),
      rawBytes: rawHtml.length,
    };
  }
}
