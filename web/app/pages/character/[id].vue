<script setup lang="ts">
import type { TabsItem } from "@nuxt/ui";
import type { ExploratoryLevels } from "@xivtodo/db";
import { ALL_DUTY_ENTRIES } from "../../../shared/data/all-duties";
import { CHALLENGE_CATEGORIES, CHALLENGE_SECTIONS } from "../../../shared/data/challenges";
import { ENCOUNTER_CATEGORIES, ENCOUNTER_EXPANSIONS } from "../../../shared/data/encounters";
import { QUESTLINE_CATEGORIES, QUESTLINE_SECTIONS } from "../../../shared/data/questlines";
import { computeVerifiedEncounters } from "../../../shared/utils/completions";
import { getLodestoneCharacterUrl } from "../../../shared/utils/lodestone";
import { formatRelativeTime } from "../../../shared/utils/time";

const route = useRoute();
const { t, locale } = useI18n();

const idParam = computed(() => String(route.params.id ?? ""));

interface PublicCharacterResponse {
  character: {
    lodestoneId: number;
    name: string;
    world: string;
    dc: string;
    avatar: string;
    portrait: string;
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
    exploratoryLevels?: ExploratoryLevels;
    profilePublic: boolean;
    achievementsPrivate: boolean;
    totalAchievements: number;
    totalAchievementPoints: number;
    playingSince: number | null;
    lastScrapedAt: number;
  };
  collections: {
    mounts: number[];
    minions: number[];
    achievements: Record<string, number>;
  };
}

const { data, error } = await useFetch<PublicCharacterResponse>(
  () => `/api/public/characters/${encodeURIComponent(idParam.value)}`,
);

if (error.value || !data.value) {
  throw createError({
    statusCode: 404,
    statusMessage: t("character.notFoundTitle"),
    message: t("character.notFoundDescription"),
  });
}

const VALID_TABS = new Set(["overview", "encounters", "questlines", "challenges"]);

const activeTab = computed<string>({
  get() {
    const raw = typeof route.query.tab === "string" ? route.query.tab : "overview";
    return VALID_TABS.has(raw) ? raw : "overview";
  },
  set(value: string) {
    const next = VALID_TABS.has(value) ? value : "overview";
    navigateTo(
      {
        path: route.path,
        query: next === "overview" ? {} : { tab: next },
      },
      { replace: true },
    );
  },
});

const tabItems = computed<TabsItem[]>(() => [
  { label: t("nav.profile"), icon: "i-fa-solid-user", value: "overview", slot: "overview" },
  { label: t("nav.encounters"), icon: "i-fa-solid-swords", value: "encounters", slot: "encounters" },
  { label: t("nav.questlines"), icon: "i-fa-solid-scroll", value: "questlines", slot: "questlines" },
  { label: t("nav.challenges"), icon: "i-fa-solid-trophy", value: "challenges", slot: "challenges" },
]);

const achievementsSet = computed<Set<number>>(() => {
  const raw = data.value?.collections.achievements ?? {};
  const set = new Set<number>();
  for (const key of Object.keys(raw)) {
    const id = Number.parseInt(key, 10);
    if (Number.isFinite(id)) set.add(id);
  }
  return set;
});

const achievementsPublic = computed(
  () => Boolean(data.value && !data.value.character.achievementsPrivate && achievementsSet.value.size > 0),
);

const mountsSet = computed(() => new Set(data.value?.collections.mounts ?? []));
const minionsSet = computed(() => new Set(data.value?.collections.minions ?? []));
const emptyManualSet = new Set<number>();

const verifiedMap = computed(() =>
  computeVerifiedEncounters(ALL_DUTY_ENTRIES, achievementsSet.value, achievementsPublic.value),
);

const { mounts, minions, loadingMounts, loadingMinions, ensureLoaded } = useCollectionCatalog();
const showMounts = ref(false);
const showMinions = ref(false);

async function toggleMountsFilter() {
  showMounts.value = !showMounts.value;
  if (showMounts.value) await ensureLoaded("mounts");
}

async function toggleMinionsFilter() {
  showMinions.value = !showMinions.value;
  if (showMinions.value) await ensureLoaded("minions");
}

const nowSec = ref(Math.floor(Date.now() / 1000));
onMounted(() => {
  nowSec.value = Math.floor(Date.now() / 1000);
});

const lodestoneUrl = computed(() =>
  data.value ? getLodestoneCharacterUrl(data.value.character.lodestoneId, locale.value) : "",
);

useSeoMeta({
  title: () => `${data.value?.character.name} (${data.value?.character.world})`,
  description: () => t("character.seoDescription", { name: data.value?.character.name ?? "", world: data.value?.character.world ?? "" }),
  ogTitle: () => `${data.value?.character.name} · ${data.value?.character.world} (${data.value?.character.dc})`,
  ogImage: () => data.value?.character.portrait || data.value?.character.avatar || undefined,
});
</script>

<template>
  <UContainer v-if="data" class="py-6 sm:py-8 max-w-6xl space-y-6">
    <!-- Shared profile banner -->
    <UAlert
      color="primary"
      variant="subtle"
      icon="i-fa-solid-globe"
      :description="t('character.sharedBanner')"
      :actions="[
        {
          label: t('character.backToApp'),
          to: '/',
          color: 'primary',
          size: 'xs',
        },
      ]"
    />

    <!-- Character header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-default pb-6">
      <div class="flex items-center gap-4 min-w-0">
        <UAvatar
          v-if="data.character.avatar"
          :src="data.character.avatar"
          :alt="data.character.name"
          size="3xl"
          class="ring-2 ring-primary/40"
        />
        <div class="min-w-0 space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-highlighted truncate">
              {{ data.character.name }}
            </h1>
            <UBadge color="primary" variant="subtle" size="sm">
              {{ t("character.publicBadge") }}
            </UBadge>
          </div>
          <p class="text-sm text-muted">
            {{ data.character.world }} ({{ data.character.dc }}) ·
            {{
              t("home.dashboard.lastUpdated", {
                time: formatRelativeTime(data.character.lastScrapedAt, locale, nowSec),
              })
            }}
          </p>
        </div>
      </div>

      <UButton
        :to="lodestoneUrl"
        target="_blank"
        external
        icon="i-fa-solid-arrow-up-right-from-square"
        color="neutral"
        variant="outline"
        size="sm"
      >
        {{ t("shared.lodestone") }}
      </UButton>
    </div>

    <!-- Read-only character tabs -->
    <UTabs
      v-model="activeTab"
      :items="tabItems"
      variant="link"
      color="primary"
      class="w-full"
      :ui="{ list: 'overflow-x-auto xt-scroll-strip', content: 'pt-6' }"
    >
      <template #overview>
        <TrackerProfileOverview
          :character="data.character"
          :mounts-count="data.collections.mounts.length"
          :minions-count="data.collections.minions.length"
          :verified-map="verifiedMap"
          :manual-ids="emptyManualSet"
          :show-bio="false"
        />
      </template>

      <template #encounters>
        <div class="space-y-8">
          <div class="flex flex-wrap items-center justify-end gap-2">
            <UButton
              :color="showMounts ? 'primary' : 'neutral'"
              :variant="showMounts ? 'solid' : 'outline'"
              size="sm"
              icon="i-fa-solid-horse-saddle"
              :loading="loadingMounts"
              :aria-pressed="showMounts"
              @click="toggleMountsFilter"
            >
              {{ t("character.mounts") }}
            </UButton>
            <UButton
              :color="showMinions ? 'primary' : 'neutral'"
              :variant="showMinions ? 'solid' : 'outline'"
              size="sm"
              icon="i-fa-solid-cat-space"
              :loading="loadingMinions"
              :aria-pressed="showMinions"
              @click="toggleMinionsFilter"
            >
              {{ t("character.minions") }}
            </UButton>
          </div>

          <section v-for="exp in ENCOUNTER_EXPANSIONS" :key="exp.id" class="space-y-4">
            <h2 class="text-xl font-bold tracking-tight text-highlighted border-b border-default pb-2">
              {{ t(exp.titleKey) }}
            </h2>
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div v-for="(col, colIdx) in exp.columns" :key="colIdx" class="space-y-6">
                <TrackerDutyList
                  v-for="group in col"
                  :key="group.key"
                  :title="t(group.titleKey)"
                  :duties="ENCOUNTER_CATEGORIES[group.key]"
                  :icon="group.icon"
                  :show-total="group.showTotal"
                  show-character-status
                  :editable="false"
                  :verified-map="verifiedMap"
                  :manual-ids="emptyManualSet"
                  :achievements-set="achievementsSet"
                  :achievements-public="achievementsPublic"
                  :spoilers-option="0"
                  :patch-nums-option="0"
                  :show-mounts="showMounts"
                  :show-minions="showMinions"
                  :mounts-catalog="mounts"
                  :minions-catalog="minions"
                  :owned-mounts="mountsSet"
                  :owned-minions="minionsSet"
                />
              </div>
            </div>
          </section>
        </div>
      </template>

      <template #questlines>
        <div class="space-y-10">
          <section v-for="section in QUESTLINE_SECTIONS" :key="section.id" class="space-y-4">
            <h2 class="text-xl font-bold tracking-tight text-highlighted border-b border-default pb-2">
              {{ t(section.titleKey) }}
            </h2>
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div v-for="(col, colIdx) in section.columns" :key="colIdx" class="space-y-6">
                <TrackerDutyList
                  v-for="group in col"
                  :key="group.key"
                  :title="t(group.titleKey)"
                  :duties="QUESTLINE_CATEGORIES[group.key]"
                  :icon="group.icon"
                  show-character-status
                  :editable="false"
                  :verified-map="verifiedMap"
                  :manual-ids="emptyManualSet"
                  :achievements-set="achievementsSet"
                  :achievements-public="achievementsPublic"
                  :spoilers-option="0"
                  :patch-nums-option="0"
                />
              </div>
            </div>
          </section>
        </div>
      </template>

      <template #challenges>
        <div class="space-y-10">
          <section v-for="section in CHALLENGE_SECTIONS" :key="section.id" class="space-y-4">
            <h2 class="text-xl font-bold tracking-tight text-highlighted border-b border-default pb-2">
              {{ t(section.titleKey) }}
            </h2>
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div v-for="(col, colIdx) in section.columns" :key="colIdx" class="space-y-6">
                <TrackerDutyList
                  v-for="group in col"
                  :key="group.key"
                  :title="t(group.titleKey)"
                  :duties="CHALLENGE_CATEGORIES[group.key]"
                  :icon="group.icon"
                  show-character-status
                  :editable="false"
                  :verified-map="verifiedMap"
                  :manual-ids="emptyManualSet"
                  :achievements-set="achievementsSet"
                  :achievements-public="achievementsPublic"
                  :spoilers-option="0"
                  :patch-nums-option="0"
                />
              </div>
            </div>
          </section>
        </div>
      </template>
    </UTabs>
  </UContainer>
</template>
