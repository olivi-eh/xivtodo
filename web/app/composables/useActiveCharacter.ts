import type { ChecklistKind, ExploratoryLevels } from "@xivtodo/db";
import { ALL_DUTY_ENTRIES } from "../../shared/data/all-duties";
import {
  DEFAULT_DAILY_CHECKLIST,
  DEFAULT_WEEKLY_CHECKLIST,
} from "../../shared/data/checklists";
import {
  mergeChecklistWithDefaults,
  type MergedChecklistItem,
  type StoredChecklistItem,
} from "../../shared/utils/checklist";
import {
  computeVerifiedEncounters,
  type VerifiedDutyStatus,
} from "../../shared/utils/completions";
import type { AccountScrapeJob } from "./useAccount";

export interface TrackedCharacterProfile {
  lodestoneId: number;
  name: string;
  world: string;
  dc: string;
  avatar: string;
  portrait: string;
  bio: string;
  nameday: string;
  gender: number;
  raceId: number | null;
  tribeId: number | null;
  guardianId: number | null;
  townId: number | null;
  freeCompanyId: string | null;
  freeCompanyName: string | null;
  grandCompanyId: number | null;
  grandCompanyRankId: number | null;
  jobLevels: Record<string, number>;
  exploratoryLevels: ExploratoryLevels;
  profilePublic: boolean;
  achievementsPrivate: boolean;
  totalAchievements: number;
  totalAchievementPoints: number;
  playingSince: number | null;
  isPublic: boolean;
  isVerifiedOwner: boolean;
  lastScrapedAt: number | null;
  isInvalid: boolean;
  position: number;
  stale: boolean;
}

export interface TrackedCharacterDetail {
  character: TrackedCharacterProfile;
  collections: {
    mounts: number[];
    minions: number[];
    achievements: Record<string, number>;
  };
  encounterIds: number[];
  checklistItems: StoredChecklistItem[];
  activeScrapeJob: AccountScrapeJob | null;
}

// Track characters that already attempted an automatic stale refresh in this browser session
const autoRefreshAttempted = new Set<number>();

export function useActiveCharacter() {
  const { loggedIn, activeCharacter, refreshAccount } = useAccount();
  const { locale, t } = useI18n();
  const toast = useToast();
  const requestFetch = useRequestFetch();

  const rawDetail = useState<TrackedCharacterDetail | null>("active-character:detail", () => null);
  const loadedId = useState<number | null>("active-character:loaded-id", () => null);
  const loadedScrapedAt = useState<number | null>("active-character:loaded-scraped-at", () => null);
  const loadSeq = useState<number>("active-character:load-seq", () => 0);
  const loading = useState<boolean>("active-character:loading", () => false);
  const autoRefreshing = useState<boolean>("active-character:auto-refreshing", () => false);
  const error = useState<string | null>("active-character:error", () => null);

  const activeId = computed(() => (loggedIn.value ? activeCharacter.value?.lodestoneId ?? null : null));

  // Never expose a previous character's cached detail while switching to another character
  const detail = computed<TrackedCharacterDetail | null>(() => {
    const current = rawDetail.value;
    if (!current || activeId.value === null) return null;
    return current.character.lodestoneId === activeId.value ? current : null;
  });

  async function loadCharacterDetail(force = false): Promise<TrackedCharacterDetail | null> {
    const id = activeId.value;
    if (id === null) {
      loadSeq.value += 1;
      rawDetail.value = null;
      loadedId.value = null;
      loadedScrapedAt.value = null;
      error.value = null;
      loading.value = false;
      return null;
    }

    const expectedScrapedAt = activeCharacter.value?.lastScrapedAt ?? null;
    if (
      !force &&
      rawDetail.value !== null &&
      loadedId.value === id &&
      loadedScrapedAt.value === expectedScrapedAt
    ) {
      return rawDetail.value;
    }

    const seq = ++loadSeq.value;
    if (loadedId.value !== id) {
      rawDetail.value = null;
      loadedId.value = null;
      loadedScrapedAt.value = null;
    }

    loading.value = true;
    error.value = null;
    try {
      const data = await requestFetch<TrackedCharacterDetail>(`/api/characters/${id}`);
      if (seq !== loadSeq.value || activeId.value !== id) {
        return null;
      }
      rawDetail.value = data;
      loadedId.value = id;
      loadedScrapedAt.value = data.character.lastScrapedAt;
      return data;
    } catch (err) {
      if (seq === loadSeq.value) {
        error.value = parseApiError(err, t("error.generic")).message;
      }
      return null;
    } finally {
      if (seq === loadSeq.value) {
        loading.value = false;
      }
    }
  }

  /**
   * Triggers a non-blocking background refresh on visit when a tracked character is stale (>48h)
   * or is a migrated stub awaiting its first v2 scrape (`lastScrapedAt === null` with no active job),
   * while respecting server cooldowns and deduplication.
   */
  async function maybeAutoRefreshStale(): Promise<void> {
    if (!import.meta.client) return;
    const current = detail.value;
    if (!current) return;
    const char = current.character;
    if (!char.stale || char.isInvalid) return;
    if (current.activeScrapeJob || autoRefreshAttempted.has(char.lodestoneId)) return;

    autoRefreshAttempted.add(char.lodestoneId);
    autoRefreshing.value = true;
    try {
      const res = await $fetch<{ scrapeJob: AccountScrapeJob }>(
        `/api/characters/${char.lodestoneId}/refresh`,
        { method: "POST" },
      );
      if (rawDetail.value && rawDetail.value.character.lodestoneId === char.lodestoneId) {
        rawDetail.value = { ...rawDetail.value, activeScrapeJob: res.scrapeJob };
      }

      // Poll until scrape completes, then reload detail & account summary
      const jobId = res.scrapeJob.id;
      for (let attempt = 0; attempt < 60; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 2500));
        const pollRes = await $fetch<{ job: AccountScrapeJob }>(
          `/api/scrape-jobs/${encodeURIComponent(jobId)}`,
        );
        if (pollRes.job.status === "done" || pollRes.job.status === "failed") {
          if (pollRes.job.status === "done") {
            await refreshAccount();
            if (activeId.value === char.lodestoneId) {
              await loadCharacterDetail(true);
            }
          }
          break;
        }
      }
    } catch {
      // Silently ignore cooldown (429) or transient background refresh errors
    } finally {
      autoRefreshing.value = false;
    }
  }

  const achievementsSet = computed<Set<number>>(() => {
    const raw = detail.value?.collections.achievements;
    if (!raw) return new Set();
    const set = new Set<number>();
    for (const key of Object.keys(raw)) {
      const id = Number.parseInt(key, 10);
      if (Number.isFinite(id)) set.add(id);
    }
    return set;
  });

  const achievementsPublic = computed<boolean>(() => {
    const char = detail.value?.character;
    if (!char) return false;
    return !char.achievementsPrivate && achievementsSet.value.size > 0;
  });

  const mountsSet = computed<Set<number>>(
    () => new Set(detail.value?.collections.mounts ?? []),
  );

  const minionsSet = computed<Set<number>>(
    () => new Set(detail.value?.collections.minions ?? []),
  );

  const manualEncounterIds = computed<Set<number>>(
    () => new Set(detail.value?.encounterIds ?? []),
  );

  const encountersVerified = computed<Record<number, VerifiedDutyStatus>>(() => {
    if (!detail.value) return {};
    return computeVerifiedEncounters(
      ALL_DUTY_ENTRIES,
      achievementsSet.value,
      achievementsPublic.value,
    );
  });

  async function toggleEncounterOverride(uuid: number): Promise<void> {
    const current = detail.value;
    if (!current) return;

    const prev = current.encounterIds;
    const nextSet = new Set(prev);
    if (nextSet.has(uuid)) nextSet.delete(uuid);
    else nextSet.add(uuid);
    const next = [...nextSet].sort((a, b) => a - b);

    rawDetail.value = { ...current, encounterIds: next };

    try {
      const res = await $fetch<{ encounterIds: number[] }>(
        `/api/characters/${current.character.lodestoneId}/encounters`,
        {
          method: "PUT",
          body: { encounterIds: next },
        },
      );
      if (rawDetail.value && rawDetail.value.character.lodestoneId === current.character.lodestoneId) {
        rawDetail.value = { ...rawDetail.value, encounterIds: res.encounterIds };
      }
    } catch (err) {
      // Roll back on failure
      if (rawDetail.value && rawDetail.value.character.lodestoneId === current.character.lodestoneId) {
        rawDetail.value = { ...rawDetail.value, encounterIds: prev };
      }
      const parsed = parseApiError(err, t("error.generic"));
      toast.add({
        title: parsed.message,
        icon: "i-fa-solid-circle-exclamation",
        color: "error",
      });
    }
  }

  function getMergedChecklist(kind: ChecklistKind, nowSec: number): MergedChecklistItem[] {
    const stored = detail.value?.checklistItems ?? [];
    const defaults =
      kind === "daily"
        ? DEFAULT_DAILY_CHECKLIST
        : kind === "weekly"
          ? DEFAULT_WEEKLY_CHECKLIST
          : [];
    return mergeChecklistWithDefaults(kind, stored, defaults, locale.value, nowSec);
  }

  async function toggleChecklistItem(item: MergedChecklistItem): Promise<void> {
    const current = detail.value;
    if (!current) return;

    const nowSec = Math.floor(Date.now() / 1000);
    const nextCompleted = !item.completed;
    const prevRows = current.checklistItems;

    // Optimistic update
    if (item.id) {
      rawDetail.value = {
        ...current,
        checklistItems: prevRows.map((row) =>
          row.id === item.id
            ? { ...row, lastCompletedAt: nextCompleted ? nowSec : null, completed: nextCompleted }
            : row,
        ),
      };
    } else {
      const tempId = `temp:${item.renderKey}`;
      rawDetail.value = {
        ...current,
        checklistItems: [
          ...prevRows,
          {
            id: tempId,
            kind: item.kind,
            itemKey: item.itemKey,
            customLabel: item.customLabel,
            position: item.position,
            hidden: item.hidden,
            lastCompletedAt: nextCompleted ? nowSec : null,
            completed: nextCompleted,
          },
        ],
      };
    }

    try {
      if (item.id) {
        const { item: saved } = await $fetch<{ item: StoredChecklistItem }>(
          `/api/characters/${current.character.lodestoneId}/checklist/${encodeURIComponent(item.id)}`,
          {
            method: "PATCH",
            body: { completed: nextCompleted },
          },
        );
        if (rawDetail.value && rawDetail.value.character.lodestoneId === current.character.lodestoneId) {
          rawDetail.value = {
            ...rawDetail.value,
            checklistItems: rawDetail.value.checklistItems.map((row) =>
              row.id === saved.id ? saved : row,
            ),
          };
        }
      } else {
        const { item: created } = await $fetch<{ item: StoredChecklistItem }>(
          `/api/characters/${current.character.lodestoneId}/checklist`,
          {
            method: "POST",
            body: {
              kind: item.kind,
              itemKey: item.itemKey,
              position: item.position,
              hidden: item.hidden,
              completed: nextCompleted,
            },
          },
        );
        if (rawDetail.value && rawDetail.value.character.lodestoneId === current.character.lodestoneId) {
          const tempId = `temp:${item.renderKey}`;
          rawDetail.value = {
            ...rawDetail.value,
            checklistItems: rawDetail.value.checklistItems.map((row) =>
              row.id === tempId ? created : row,
            ),
          };
        }
      }
    } catch (err) {
      if (rawDetail.value && rawDetail.value.character.lodestoneId === current.character.lodestoneId) {
        rawDetail.value = { ...rawDetail.value, checklistItems: prevRows };
      }
      toast.add({
        title: parseApiError(err, t("error.generic")).message,
        icon: "i-fa-solid-circle-exclamation",
        color: "error",
      });
    }
  }

  async function toggleChecklistItemHidden(item: MergedChecklistItem): Promise<void> {
    const current = detail.value;
    if (!current || item.custom) return;

    const nextHidden = !item.hidden;
    const prevRows = current.checklistItems;

    if (item.id) {
      rawDetail.value = {
        ...current,
        checklistItems: prevRows.map((row) =>
          row.id === item.id ? { ...row, hidden: nextHidden } : row,
        ),
      };
    } else {
      const tempId = `temp:${item.renderKey}`;
      rawDetail.value = {
        ...current,
        checklistItems: [
          ...prevRows,
          {
            id: tempId,
            kind: item.kind,
            itemKey: item.itemKey,
            customLabel: null,
            position: item.position,
            hidden: nextHidden,
            lastCompletedAt: null,
            completed: false,
          },
        ],
      };
    }

    try {
      if (item.id) {
        const { item: saved } = await $fetch<{ item: StoredChecklistItem }>(
          `/api/characters/${current.character.lodestoneId}/checklist/${encodeURIComponent(item.id)}`,
          {
            method: "PATCH",
            body: { hidden: nextHidden },
          },
        );
        if (rawDetail.value && rawDetail.value.character.lodestoneId === current.character.lodestoneId) {
          rawDetail.value = {
            ...rawDetail.value,
            checklistItems: rawDetail.value.checklistItems.map((row) =>
              row.id === saved.id ? saved : row,
            ),
          };
        }
      } else {
        const { item: created } = await $fetch<{ item: StoredChecklistItem }>(
          `/api/characters/${current.character.lodestoneId}/checklist`,
          {
            method: "POST",
            body: {
              kind: item.kind,
              itemKey: item.itemKey,
              position: item.position,
              hidden: nextHidden,
              completed: false,
            },
          },
        );
        if (rawDetail.value && rawDetail.value.character.lodestoneId === current.character.lodestoneId) {
          const tempId = `temp:${item.renderKey}`;
          rawDetail.value = {
            ...rawDetail.value,
            checklistItems: rawDetail.value.checklistItems.map((row) =>
              row.id === tempId ? created : row,
            ),
          };
        }
      }
    } catch (err) {
      if (rawDetail.value && rawDetail.value.character.lodestoneId === current.character.lodestoneId) {
        rawDetail.value = { ...rawDetail.value, checklistItems: prevRows };
      }
      toast.add({
        title: parseApiError(err, t("error.generic")).message,
        icon: "i-fa-solid-circle-exclamation",
        color: "error",
      });
    }
  }

  async function addCustomChecklistItem(kind: ChecklistKind, label: string): Promise<boolean> {
    const current = detail.value;
    const trimmed = label.trim();
    if (!current || !trimmed) return false;

    const nowSec = Math.floor(Date.now() / 1000);
    const mergedOfKind = getMergedChecklist(kind, nowSec);
    const nextPosition = mergedOfKind.length;

    try {
      const { item: created } = await $fetch<{ item: StoredChecklistItem }>(
        `/api/characters/${current.character.lodestoneId}/checklist`,
        {
          method: "POST",
          body: {
            kind,
            customLabel: trimmed,
            position: nextPosition,
            hidden: false,
            completed: false,
          },
        },
      );
      if (rawDetail.value && rawDetail.value.character.lodestoneId === current.character.lodestoneId) {
        rawDetail.value = {
          ...rawDetail.value,
          checklistItems: [...rawDetail.value.checklistItems, created],
        };
      }
      return true;
    } catch (err) {
      toast.add({
        title: parseApiError(err, t("error.generic")).message,
        icon: "i-fa-solid-circle-exclamation",
        color: "error",
      });
      return false;
    }
  }

  async function removeChecklistItem(item: MergedChecklistItem): Promise<void> {
    const current = detail.value;
    if (!current || !item.id || !item.custom) return;

    const prevRows = current.checklistItems;
    rawDetail.value = {
      ...current,
      checklistItems: prevRows.filter((row) => row.id !== item.id),
    };

    try {
      await $fetch(
        `/api/characters/${current.character.lodestoneId}/checklist/${encodeURIComponent(item.id)}`,
        { method: "DELETE" },
      );
    } catch (err) {
      if (rawDetail.value && rawDetail.value.character.lodestoneId === current.character.lodestoneId) {
        rawDetail.value = { ...rawDetail.value, checklistItems: prevRows };
      }
      toast.add({
        title: parseApiError(err, t("error.generic")).message,
        icon: "i-fa-solid-circle-exclamation",
        color: "error",
      });
    }
  }

  async function reorderChecklistItems(
    kind: ChecklistKind,
    reorderedOfKind: MergedChecklistItem[],
  ): Promise<void> {
    const current = detail.value;
    if (!current) return;

    const nowSec = Math.floor(Date.now() / 1000);
    const prevRows = current.checklistItems;

    const allKinds: ChecklistKind[] = ["daily", "weekly", "adhoc"];
    const payloadItems: Array<{
      id?: string;
      kind: ChecklistKind;
      itemKey: string | null;
      customLabel: string | null;
      position: number;
      hidden: boolean;
      lastCompletedAt: number | null;
    }> = [];

    for (const k of allKinds) {
      const list = k === kind ? reorderedOfKind : getMergedChecklist(k, nowSec);
      list.forEach((item, index) => {
        // Keep persisted items plus all items of the reordered kind so order is fully saved
        if (k === kind || item.id !== null) {
          payloadItems.push({
            ...(item.id && !item.id.startsWith("temp:") ? { id: item.id } : {}),
            kind: k,
            itemKey: item.itemKey,
            customLabel: item.customLabel,
            position: index,
            hidden: item.hidden,
            lastCompletedAt: item.lastCompletedAt,
          });
        }
      });
    }

    // Optimistically reflect the reordered list
    rawDetail.value = {
      ...current,
      checklistItems: payloadItems.map((entry, idx) => ({
        id: entry.id ?? `temp:${entry.kind}:${entry.itemKey ?? idx}`,
        kind: entry.kind,
        itemKey: entry.itemKey,
        customLabel: entry.customLabel,
        position: entry.position,
        hidden: entry.hidden,
        lastCompletedAt: entry.lastCompletedAt,
      })),
    };

    try {
      const { items } = await $fetch<{ items: StoredChecklistItem[] }>(
        `/api/characters/${current.character.lodestoneId}/checklist`,
        {
          method: "PUT",
          body: { items: payloadItems },
        },
      );
      if (rawDetail.value && rawDetail.value.character.lodestoneId === current.character.lodestoneId) {
        rawDetail.value = { ...rawDetail.value, checklistItems: items };
      }
    } catch (err) {
      if (rawDetail.value && rawDetail.value.character.lodestoneId === current.character.lodestoneId) {
        rawDetail.value = { ...rawDetail.value, checklistItems: prevRows };
      }
      toast.add({
        title: parseApiError(err, t("error.generic")).message,
        icon: "i-fa-solid-circle-exclamation",
        color: "error",
      });
    }
  }

  return {
    detail,
    loading,
    autoRefreshing,
    error,
    achievementsSet,
    achievementsPublic,
    mountsSet,
    minionsSet,
    manualEncounterIds,
    encountersVerified,
    loadCharacterDetail,
    maybeAutoRefreshStale,
    toggleEncounterOverride,
    getMergedChecklist,
    toggleChecklistItem,
    toggleChecklistItemHidden,
    addCustomChecklistItem,
    removeChecklistItem,
    reorderChecklistItems,
  };
}
