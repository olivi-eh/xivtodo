import { parseHTML } from "linkedom/worker";
import { selectors } from "../selectors.js";
import { resolveMinionId, resolveMountId } from "../lookups.js";
import {
  IncompleteScrapeError,
  ScrapedCollectionSchema,
  SelectorMismatchError,
  type ScrapedCollection,
} from "../types.js";

export type CollectionKind = "mounts" | "minions";

export function parseCollectionHtml(kind: CollectionKind, html: string): ScrapedCollection {
  const { document } = parseHTML(html);
  const sel = kind === "mounts" ? selectors.mounts : selectors.minions;
  const resolveId = kind === "mounts" ? resolveMountId : resolveMinionId;

  const container = document.querySelector(sel.container);
  const totalText = document.querySelector(sel.total)?.textContent?.trim() ?? "";
  const emptyMarker = document.querySelector(sel.emptyMarker);

  // Fail-closed: distinguish genuine empty/private page (.parts__zero) from changed CSS or truncated 200
  if (!container && !emptyMarker) {
    throw new SelectorMismatchError(kind, sel.container, `neither ${sel.container} nor ${sel.emptyMarker} found`);
  }

  if (!container && emptyMarker) {
    return ScrapedCollectionSchema.parse({ ids: [], unmappedNames: [] });
  }

  const totalMatch = new RegExp(sel.totalRegex, "i").exec(totalText);
  const expectedTotal = totalMatch?.[1] ? Number.parseInt(totalMatch[1].replaceAll(",", ""), 10) : null;

  const nameEls = [...document.querySelectorAll(sel.name)];
  const rawNames = nameEls.map((el) => el.textContent?.trim() ?? "").filter(Boolean);

  if (expectedTotal !== null && rawNames.length < expectedTotal) {
    throw new IncompleteScrapeError(kind, `parsed ${rawNames.length} of ${expectedTotal} ${kind}`);
  }
  if (expectedTotal === null && rawNames.length === 0 && !emptyMarker) {
    throw new SelectorMismatchError(kind, sel.name, `container ${sel.container} present but 0 names matched`);
  }

  const idSet = new Set<number>();
  const unmappedSet = new Set<string>();

  for (const name of rawNames) {
    const id = resolveId(name);
    if (id !== null) {
      idSet.add(id);
    } else {
      unmappedSet.add(name);
    }
  }

  const ids = [...idSet].sort((a, b) => a - b);
  const unmappedNames = [...unmappedSet].sort((a, b) => a.localeCompare(b));

  return ScrapedCollectionSchema.parse({ ids, unmappedNames });
}
