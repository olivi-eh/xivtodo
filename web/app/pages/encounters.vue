<script setup lang="ts">
import { ENCOUNTER_CATEGORIES, ENCOUNTER_EXPANSIONS } from "../../shared/data/encounters";

const { t } = useI18n();
const { loggedIn, account, hasCharacter, activeCharacter } = useAccount();
const {
  detail,
  autoRefreshing,
  achievementsSet,
  achievementsPublic,
  mountsSet,
  minionsSet,
  manualEncounterIds,
  encountersVerified,
  loadCharacterDetail,
  maybeAutoRefreshStale,
  toggleEncounterOverride,
} = useActiveCharacter();

const { mounts, minions, loadingMounts, loadingMinions, ensureLoaded } = useCollectionCatalog();

if (loggedIn.value && hasCharacter.value) {
  await loadCharacterDetail();
}

watch(
  () => [loggedIn.value, activeCharacter.value?.lodestoneId, activeCharacter.value?.lastScrapedAt] as const,
  async ([isSignedIn, id]) => {
    await loadCharacterDetail();
    if (isSignedIn && id) {
      void maybeAutoRefreshStale();
    }
  },
);

onMounted(() => {
  if (loggedIn.value && hasCharacter.value) {
    void maybeAutoRefreshStale();
  }
});

const showMounts = ref(false);
const showMinions = ref(false);
const hideCleared = ref(false);

async function toggleMountsFilter() {
  showMounts.value = !showMounts.value;
  if (showMounts.value) {
    await ensureLoaded("mounts");
  }
}

async function toggleMinionsFilter() {
  showMinions.value = !showMinions.value;
  if (showMinions.value) {
    await ensureLoaded("minions");
  }
}

const showCharacterStatus = computed(() => Boolean(loggedIn.value && detail.value));
const spoilersOption = computed<0 | 1 | 2>(() => account.value?.user.settings.spoilersOption ?? 0);
const patchNumsOption = computed<0 | 1 | 2>(() => account.value?.user.settings.patchNumsOption ?? 0);

useSeoMeta({
  title: () => t("nav.encounters"),
  description: () => t("home.dashboard.card.encountersDesc"),
});
</script>

<template>
  <UContainer class="py-6 sm:py-8 max-w-6xl space-y-6">
    <AppPageHeader
      :title="t('nav.encounters')"
      :description="
        detail?.character.name || activeCharacter?.name
          ? t('pageHeader.clearedByCharacter', { characterName: detail?.character.name || activeCharacter?.name })
          : t('home.dashboard.card.encountersDesc')
      "
      show-character-context
    >
      <template #links>
        <div class="flex flex-wrap items-center gap-2">
          <UBadge
            v-if="autoRefreshing || detail?.activeScrapeJob"
            color="primary"
            variant="subtle"
            icon="i-fa-solid-circle-notch"
          >
            {{ t("settings.characters.syncing") }}
          </UBadge>

          <UButton
            v-if="showCharacterStatus"
            :color="hideCleared ? 'primary' : 'neutral'"
            :variant="hideCleared ? 'solid' : 'outline'"
            size="sm"
            :icon="hideCleared ? 'i-fa-solid-eye-slash' : 'i-fa-solid-filter'"
            :aria-pressed="hideCleared"
            @click="hideCleared = !hideCleared"
          >
            {{ t("encounters.hideCleared") }}
          </UButton>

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
      </template>
    </AppPageHeader>

    <!-- Expansion jump nav (horizontally scrollable pill bar on mobile) -->
    <nav
      :aria-label="t('nav.encounters')"
      class="-mx-4 px-4 sm:mx-0 sm:px-0 flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto xt-scroll-strip pb-1"
    >
      <UButton
        v-for="exp in ENCOUNTER_EXPANSIONS"
        :key="exp.id"
        :to="`#${exp.id}`"
        color="neutral"
        variant="soft"
        size="xs"
        class="rounded-full shrink-0"
      >
        {{ t(exp.titleKey) }}
      </UButton>
    </nav>

    <!-- Expansion sections -->
    <div class="space-y-8 sm:space-y-10">
      <section
        v-for="exp in ENCOUNTER_EXPANSIONS"
        :id="exp.id"
        :key="exp.id"
        class="scroll-mt-20 space-y-4"
      >
        <h2 class="text-xl font-bold tracking-tight text-highlighted border-b border-default pb-2">
          {{ t(exp.titleKey) }}
        </h2>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          <div
            v-for="(col, colIdx) in exp.columns"
            :key="colIdx"
            class="space-y-5"
          >
            <TrackerDutyList
              v-for="group in col"
              :key="group.key"
              :title="t(group.titleKey)"
              :duties="ENCOUNTER_CATEGORIES[group.key]"
              :icon="group.icon"
              :show-total="group.showTotal"
              :show-character-status="showCharacterStatus"
              :editable="showCharacterStatus"
              :verified-map="encountersVerified"
              :manual-ids="manualEncounterIds"
              :achievements-set="achievementsSet"
              :achievements-public="achievementsPublic"
              :spoilers-option="spoilersOption"
              :patch-nums-option="patchNumsOption"
              :hide-cleared="hideCleared"
              :show-mounts="showMounts"
              :show-minions="showMinions"
              :mounts-catalog="mounts"
              :minions-catalog="minions"
              :owned-mounts="mountsSet"
              :owned-minions="minionsSet"
              @toggle-manual="toggleEncounterOverride"
            />
          </div>
        </div>
      </section>
    </div>
  </UContainer>
</template>
