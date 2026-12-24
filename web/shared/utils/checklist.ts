import type { ChecklistKind } from "@xivtodo/db";
import { getLocalizedName, type ChecklistDefaultItem } from "../data/catalog";
import { isChecklistItemCompleted } from "./resets";

export interface StoredChecklistItem {
  id: string;
  userId?: string;
  lodestoneId?: number;
  kind: ChecklistKind;
  itemKey: string | null;
  customLabel: string | null;
  position: number;
  hidden: boolean;
  lastCompletedAt: number | null;
  completed?: boolean;
}

export interface MergedChecklistItem {
  /** Persisted DB UUID, or null when a default item has never been saved to D1 yet */
  id: string | null;
  /** Stable React/Vue key */
  renderKey: string;
  kind: ChecklistKind;
  itemKey: string | null;
  customLabel: string | null;
  custom: boolean;
  label: string;
  position: number;
  hidden: boolean;
  lastCompletedAt: number | null;
  completed: boolean;
}

/**
 * Reconciles persisted D1 checklist rows with the canonical default catalog for `daily` or `weekly`
 * checklists (or maps `adhoc` custom items directly).
 * - Preserves user ordering, hidden state, and custom items
 * - Drops retired non-custom defaults that no longer exist in the catalog
 * - Appends any new/unpersisted default items in catalog order
 * - Recomputes `completed` reactively against `nowSec` so resets apply with zero DB writes
 */
export function mergeChecklistWithDefaults(
  kind: ChecklistKind,
  storedItems: readonly StoredChecklistItem[],
  defaults: readonly ChecklistDefaultItem[],
  locale: string,
  nowSec: number = Math.floor(Date.now() / 1000),
): MergedChecklistItem[] {
  const ofKind = storedItems
    .filter((item) => item.kind === kind)
    .sort((a, b) => a.position - b.position);

  if (kind === "adhoc") {
    return ofKind.map((row, index) => ({
      id: row.id,
      renderKey: row.id,
      kind: "adhoc",
      itemKey: null,
      customLabel: row.customLabel,
      custom: true,
      label: row.customLabel ?? row.itemKey ?? "",
      position: index,
      hidden: row.hidden,
      lastCompletedAt: row.lastCompletedAt,
      completed: isChecklistItemCompleted("adhoc", row.lastCompletedAt, nowSec),
    }));
  }

  const defaultsByKey = new Map<string, { item: ChecklistDefaultItem; defaultIndex: number }>();
  const defaultsByLegacyName = new Map<string, { item: ChecklistDefaultItem; defaultIndex: number }>();
  defaults.forEach((item, defaultIndex) => {
    defaultsByKey.set(item.key, { item, defaultIndex });
    defaultsByLegacyName.set(item.legacyNameEn, { item, defaultIndex });
  });

  const seenDefaultKeys = new Set<string>();
  const merged: Array<MergedChecklistItem & { sortPos: number; sortTie: number }> = [];

  for (const row of ofKind) {
    const isCustom = Boolean(row.customLabel) && !row.itemKey;
    if (isCustom) {
      merged.push({
        id: row.id,
        renderKey: row.id,
        kind,
        itemKey: null,
        customLabel: row.customLabel,
        custom: true,
        label: row.customLabel!,
        position: row.position,
        hidden: row.hidden,
        lastCompletedAt: row.lastCompletedAt,
        completed: isChecklistItemCompleted(kind, row.lastCompletedAt, nowSec),
        sortPos: row.position,
        sortTie: 1000 + merged.length,
      });
      continue;
    }

    const match =
      (row.itemKey ? defaultsByKey.get(row.itemKey) ?? defaultsByLegacyName.get(row.itemKey) : undefined);

    if (!match) {
      // Retired default item no longer in catalog
      continue;
    }
    if (seenDefaultKeys.has(match.item.key)) {
      // Deduplicate any duplicate default row
      continue;
    }
    seenDefaultKeys.add(match.item.key);

    merged.push({
      id: row.id,
      renderKey: match.item.key,
      kind,
      itemKey: match.item.key,
      customLabel: null,
      custom: false,
      label: getLocalizedName(match.item.name, locale),
      position: row.position,
      hidden: row.hidden,
      lastCompletedAt: row.lastCompletedAt,
      completed: isChecklistItemCompleted(kind, row.lastCompletedAt, nowSec),
      sortPos: row.position,
      sortTie: -1,
    });
  }

  // Append any defaults not yet present in D1
  defaults.forEach((def, defaultIndex) => {
    if (seenDefaultKeys.has(def.key)) return;
    merged.push({
      id: null,
      renderKey: def.key,
      kind,
      itemKey: def.key,
      customLabel: null,
      custom: false,
      label: getLocalizedName(def.name, locale),
      position: defaultIndex,
      hidden: false,
      lastCompletedAt: null,
      completed: false,
      sortPos: defaultIndex,
      sortTie: defaultIndex,
    });
  });

  merged.sort((a, b) => a.sortPos - b.sortPos || a.sortTie - b.sortTie);

  return merged.map(({ sortPos: _sp, sortTie: _st, ...item }, index) => ({
    ...item,
    position: index,
  }));
}

export function countHiddenChecklistItems(
  dailies: readonly MergedChecklistItem[],
  weeklies: readonly MergedChecklistItem[],
): number {
  let count = 0;
  for (const item of dailies) if (item.hidden) count += 1;
  for (const item of weeklies) if (item.hidden) count += 1;
  return count;
}

export interface ResetCountdownUnits {
  daysShort: (days: number) => string;
  hoursShort: (hours: number) => string;
  minutesShort: (minutes: number) => string;
  secondsShort: (seconds: number) => string;
}

export function formatResetCountdown(
  targetSec: number,
  nowSec: number,
  showDays: boolean,
  units: ResetCountdownUnits,
): string {
  const diff = Math.max(0, targetSec - nowSec);
  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;

  if (days > 0 && showDays) {
    return `${units.daysShort(days)} ${units.hoursShort(hours)}`;
  }
  if (hours > 0) {
    return `${units.hoursShort(hours)} ${units.minutesShort(minutes)}`;
  }
  return `${units.minutesShort(minutes)} ${units.secondsShort(seconds)}`;
}
