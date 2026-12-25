<script setup lang="ts">
import type { CollectionCatalog, CollectionSource } from "../../../shared/data/catalog";
import { SITE_LINKS } from "../../../shared/data/news";

interface Props {
  kind: "mounts" | "minions";
  catalog: CollectionCatalog | null;
  loading: boolean;
  ownedIds: ReadonlySet<number>;
  showCharacterStatus: boolean;
}

interface CollectionRow {
  id: number;
  name: string;
  icon: string;
  tradeable: boolean;
  patch: string;
  patchNum: number;
  expansion: string;
  sources: CollectionSource[];
  obtained: boolean;
  searchHaystack: string;
}

type OwnershipFilter = "all" | "obtained" | "missing";
type SortOption = "patch-desc" | "patch-asc" | "name-asc" | "name-desc";

const props = defineProps<Props>();
const { t, locale } = useI18n();

const searchQuery = ref("");
const ownershipFilter = ref<OwnershipFilter>("all");
const tradeableOnly = ref(false);
const expansionFilter = ref<string>("all");
const sourceTypeFilter = ref<string>("all");
const sortBy = ref<SortOption>("patch-desc");

const EXPANSION_FILTERS = [
  { id: "all", labelKey: "collections.filterAll" },
  { id: "2", labelKey: "shared.expansion.arr" },
  { id: "3", labelKey: "shared.expansion.hw" },
  { id: "4", labelKey: "shared.expansion.sb" },
  { id: "5", labelKey: "shared.expansion.shb" },
  { id: "6", labelKey: "shared.expansion.ew" },
  { id: "7", labelKey: "shared.expansion.dt" },
] as const;

function parsePatchNumeric(patch: string): number {
  const parts = patch.split(".");
  const major = Number.parseInt(parts[0] ?? "0", 10);
  const minor = Number.parseInt(parts[1] ?? "0", 10);
  if (!Number.isFinite(major)) return 0;
  return major * 100 + (Number.isFinite(minor) ? minor : 0);
}

const allItems = computed<CollectionRow[]>(() => {
  if (!props.catalog) return [];
  const rows: CollectionRow[] = [];

  for (const [idStr, meta] of Object.entries(props.catalog)) {
    const id = Number.parseInt(idStr, 10);
    if (!Number.isFinite(id)) continue;
    const major = meta.patch.split(".")[0] ?? "";
    const sourcesText = meta.sources.map((s) => `${s.type} ${s.text}`).join(" ");
    rows.push({
      id,
      name: meta.name,
      icon: meta.icon,
      tradeable: meta.tradeable,
      patch: meta.patch,
      patchNum: parsePatchNumeric(meta.patch),
      expansion: major,
      sources: meta.sources,
      obtained: props.ownedIds.has(id),
      searchHaystack: `${meta.name} ${sourcesText} ${meta.patch}`.toLowerCase(),
    });
  }

  return rows;
});

const totalCount = computed(() => allItems.value.length);
const obtainedCount = computed(() => {
  if (!props.showCharacterStatus) return 0;
  let count = 0;
  for (const item of allItems.value) {
    if (item.obtained) count += 1;
  }
  return count;
});
const missingCount = computed(() => Math.max(0, totalCount.value - obtainedCount.value));
const completionPercent = computed(() =>
  totalCount.value > 0 ? Math.round((obtainedCount.value / totalCount.value) * 1000) / 10 : 0,
);

const sourceTypeOptions = computed(() => {
  const types = new Set<string>();
  for (const item of allItems.value) {
    for (const source of item.sources) {
      if (source.type) types.add(source.type);
    }
  }
  const sorted = [...types].sort((a, b) => a.localeCompare(b, locale.value));
  return [
    { label: t("collections.allSources"), value: "all" },
    ...sorted.map((type) => ({ label: type, value: type })),
  ];
});

const sortOptions = computed(() => [
  { label: t("collections.sortPatchDesc"), value: "patch-desc" },
  { label: t("collections.sortPatchAsc"), value: "patch-asc" },
  { label: t("collections.sortNameAsc"), value: "name-asc" },
  { label: t("collections.sortNameDesc"), value: "name-desc" },
]);

const filteredItems = computed<CollectionRow[]>(() => {
  const q = searchQuery.value.trim().toLowerCase();

  const matched = allItems.value.filter((item) => {
    if (props.showCharacterStatus) {
      if (ownershipFilter.value === "obtained" && !item.obtained) return false;
      if (ownershipFilter.value === "missing" && item.obtained) return false;
    }
    if (tradeableOnly.value && !item.tradeable) return false;
    if (expansionFilter.value !== "all" && item.expansion !== expansionFilter.value) return false;
    if (
      sourceTypeFilter.value !== "all" &&
      !item.sources.some((s) => s.type === sourceTypeFilter.value)
    ) {
      return false;
    }
    if (q && !item.searchHaystack.includes(q)) return false;
    return true;
  });

  const sorted = [...matched];
  switch (sortBy.value) {
    case "patch-asc":
      sorted.sort((a, b) => a.patchNum - b.patchNum || a.id - b.id);
      break;
    case "name-asc":
      sorted.sort((a, b) => a.name.localeCompare(b.name, locale.value));
      break;
    case "name-desc":
      sorted.sort((a, b) => b.name.localeCompare(a.name, locale.value));
      break;
    case "patch-desc":
    default:
      sorted.sort((a, b) => b.patchNum - a.patchNum || b.id - a.id);
      break;
  }

  return sorted;
});

const hasActiveFilters = computed(
  () =>
    searchQuery.value.trim().length > 0 ||
    ownershipFilter.value !== "all" ||
    tradeableOnly.value ||
    expansionFilter.value !== "all" ||
    sourceTypeFilter.value !== "all",
);

function resetFilters() {
  searchQuery.value = "";
  ownershipFilter.value = "all";
  tradeableOnly.value = false;
  expansionFilter.value = "all";
  sourceTypeFilter.value = "all";
}

// If the user signs out, reset ownership filter so items aren't unexpectedly hidden
watch(
  () => props.showCharacterStatus,
  (active) => {
    if (!active) ownershipFilter.value = "all";
  },
);
</script>

<template>
  <div class="space-y-5">
    <!-- Character collection progress bar -->
    <UCard v-if="props.showCharacterStatus && totalCount > 0" variant="outline" :ui="{ body: 'py-3.5 px-4 sm:py-4 sm:px-5' }">
      <div class="space-y-2">
        <div class="flex flex-wrap items-baseline justify-between gap-2 text-sm">
          <span class="font-medium text-highlighted">
            {{
              t("collections.progressSummary", {
                obtained: obtainedCount.toLocaleString(locale),
                total: totalCount.toLocaleString(locale),
              })
            }}
          </span>
          <span class="font-mono text-xs font-semibold text-primary tabular-nums">
            {{ completionPercent.toLocaleString(locale) }}%
          </span>
        </div>
        <UProgress
          :model-value="obtainedCount"
          :max="totalCount"
          color="primary"
          size="sm"
        />
      </div>
    </UCard>

    <!-- Search & filter toolbar -->
    <div class="space-y-3">
      <div class="flex flex-col lg:flex-row lg:items-center gap-2.5">
        <UInput
          v-model="searchQuery"
          icon="i-fa-solid-magnifying-glass"
          :placeholder="props.kind === 'mounts' ? t('collections.searchMounts') : t('collections.searchMinions')"
          class="flex-1"
          :ui="{ trailing: 'pe-1' }"
        >
          <template v-if="searchQuery" #trailing>
            <UButton
              color="neutral"
              variant="link"
              size="xs"
              icon="i-fa-solid-xmark"
              :aria-label="t('collections.clearSearch')"
              @click="searchQuery = ''"
            />
          </template>
        </UInput>

        <div class="flex flex-wrap items-center gap-2">
          <!-- Ownership segmented filter -->
          <div
            v-if="props.showCharacterStatus"
            role="group"
            :aria-label="t('collections.ownershipFilterLabel')"
            class="inline-flex items-center rounded-lg border border-default bg-elevated p-0.5"
          >
            <UButton
              :color="ownershipFilter === 'all' ? 'primary' : 'neutral'"
              :variant="ownershipFilter === 'all' ? 'soft' : 'ghost'"
              size="xs"
              :aria-pressed="ownershipFilter === 'all'"
              @click="ownershipFilter = 'all'"
            >
              {{ t("collections.filterAll") }}
            </UButton>
            <UButton
              :color="ownershipFilter === 'obtained' ? 'primary' : 'neutral'"
              :variant="ownershipFilter === 'obtained' ? 'soft' : 'ghost'"
              size="xs"
              :aria-pressed="ownershipFilter === 'obtained'"
              @click="ownershipFilter = 'obtained'"
            >
              {{ t("collections.filterObtained", { count: obtainedCount.toLocaleString(locale) }) }}
            </UButton>
            <UButton
              :color="ownershipFilter === 'missing' ? 'primary' : 'neutral'"
              :variant="ownershipFilter === 'missing' ? 'soft' : 'ghost'"
              size="xs"
              :aria-pressed="ownershipFilter === 'missing'"
              @click="ownershipFilter = 'missing'"
            >
              {{ t("collections.filterMissing", { count: missingCount.toLocaleString(locale) }) }}
            </UButton>
          </div>

          <UButton
            :color="tradeableOnly ? 'primary' : 'neutral'"
            :variant="tradeableOnly ? 'solid' : 'outline'"
            size="sm"
            icon="i-fa-light-comments-dollar"
            :aria-pressed="tradeableOnly"
            @click="tradeableOnly = !tradeableOnly"
          >
            {{ t("collections.tradeableOnly") }}
          </UButton>

          <USelect
            v-model="sourceTypeFilter"
            :items="sourceTypeOptions"
            value-key="value"
            size="sm"
            :aria-label="t('collections.sourceFilterLabel')"
            class="min-w-36"
          />

          <USelect
            v-model="sortBy"
            :items="sortOptions"
            value-key="value"
            size="sm"
            :aria-label="t('collections.sortLabel')"
            class="min-w-36"
          />
        </div>
      </div>

      <!-- Expansion pill filter strip -->
      <div
        role="group"
        :aria-label="t('collections.expansionFilterLabel')"
        class="-mx-4 px-4 sm:mx-0 sm:px-0 flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto xt-scroll-strip pb-1"
      >
        <UButton
          v-for="exp in EXPANSION_FILTERS"
          :key="exp.id"
          :color="expansionFilter === exp.id ? 'primary' : 'neutral'"
          :variant="expansionFilter === exp.id ? 'solid' : 'soft'"
          size="xs"
          class="rounded-full shrink-0"
          :aria-pressed="expansionFilter === exp.id"
          @click="expansionFilter = exp.id"
        >
          {{ t(exp.labelKey) }}
        </UButton>
      </div>

      <!-- Results count + reset -->
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>
          {{
            t("collections.showingCount", {
              shown: filteredItems.length.toLocaleString(locale),
              total: totalCount.toLocaleString(locale),
            })
          }}
        </span>
        <UButton
          v-if="hasActiveFilters"
          color="neutral"
          variant="link"
          size="xs"
          icon="i-fa-solid-rotate-left"
          class="px-0"
          @click="resetFilters"
        >
          {{ t("collections.resetFilters") }}
        </UButton>
      </div>
    </div>

    <!-- Loading skeleton -->
    <div v-if="props.loading && totalCount === 0" class="grid grid-cols-1 md:grid-cols-2 gap-3">
      <USkeleton v-for="n in 12" :key="n" class="h-18 rounded-xl" />
    </div>

    <!-- Empty search/filter state -->
    <UCard v-else-if="filteredItems.length === 0" variant="subtle">
      <UEmpty
        :icon="props.kind === 'mounts' ? 'i-fa-solid-horse-saddle' : 'i-fa-solid-cat-space'"
        :title="t('collections.noMatchesTitle')"
        :description="t('collections.noMatchesDescription')"
        :actions="
          hasActiveFilters
            ? [
                {
                  label: t('collections.resetFilters'),
                  icon: 'i-fa-solid-rotate-left',
                  color: 'primary',
                  onClick: resetFilters,
                },
              ]
            : undefined
        "
      />
    </UCard>

    <!-- Collection grid -->
    <ul v-else class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
      <li
        v-for="(item, index) in filteredItems"
        :key="item.id"
        class="flex items-start gap-3 rounded-xl border border-default p-3 transition-colors"
        :class="[
          index >= 16 && 'xt-deferred-item',
          props.showCharacterStatus && item.obtained
            ? 'bg-elevated/35 border-default/70'
            : 'bg-elevated/70 hover:border-primary/40',
        ]"
      >
        <!-- Icon -->
        <div class="relative shrink-0">
          <img
            :src="item.icon"
            :alt="item.name"
            width="40"
            height="40"
            loading="lazy"
            class="size-10 rounded-lg border border-default/60 object-contain bg-muted/40"
            :class="props.showCharacterStatus && item.obtained && 'opacity-65'"
          >
        </div>

        <!-- Details -->
        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-1.5 min-w-0">
              <UIcon
                v-if="props.showCharacterStatus"
                :name="item.obtained ? 'i-fa-light-badge-check' : 'i-fa-light-circle'"
                class="size-4 shrink-0"
                :class="item.obtained ? 'text-success' : 'text-muted/55'"
                :aria-label="item.obtained ? t('encounters.obtained') : t('collections.notObtained')"
              />
              <span
                class="font-medium text-sm truncate"
                :class="props.showCharacterStatus && item.obtained ? 'text-toned' : 'text-highlighted'"
              >
                {{ item.name }}
              </span>
              <UTooltip v-if="item.tradeable" :text="t('encounters.tradeable')">
                <UIcon
                  name="i-fa-light-comments-dollar"
                  class="size-3.5 text-warning shrink-0"
                  :aria-label="t('encounters.tradeable')"
                />
              </UTooltip>
            </div>

            <UBadge
              v-if="item.patch"
              color="neutral"
              variant="soft"
              size="xs"
              class="font-mono shrink-0"
            >
              {{ item.patch }}
            </UBadge>
          </div>

          <div v-if="item.sources.length > 0" class="space-y-0.5 text-xs text-muted">
            <p v-for="(source, sIdx) in item.sources" :key="sIdx" class="leading-snug break-words">
              <span class="font-medium text-toned">{{ source.type }}</span>
              <span> · {{ source.text }}</span>
            </p>
          </div>
          <p v-else class="text-xs text-muted italic">
            {{ t("collections.unknownSource") }}
          </p>
        </div>
      </li>
    </ul>

    <!-- Data source attribution -->
    <p class="pt-2 text-xs text-muted text-center sm:text-left">
      <i18n-t keypath="collections.dataAttribution" tag="span">
        <template #source>
          <a
            :href="SITE_LINKS.ffxivCollect"
            target="_blank"
            rel="noopener noreferrer"
            class="text-toned underline underline-offset-2 hover:text-primary transition-colors"
          >FFXIV Collect</a>
        </template>
      </i18n-t>
    </p>
  </div>
</template>
