<script setup lang="ts">
import { CHALLENGE_CATEGORIES, CHALLENGE_SECTIONS } from "../../shared/data/challenges";

const { t } = useI18n();
const { loggedIn, account, hasCharacter, activeCharacter } = useAccount();
const {
  detail,
  autoRefreshing,
  achievementsSet,
  achievementsPublic,
  manualEncounterIds,
  encountersVerified,
  loadCharacterDetail,
  maybeAutoRefreshStale,
  toggleEncounterOverride,
} = useActiveCharacter();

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

const hideCleared = ref(false);
const showCharacterStatus = computed(() => Boolean(loggedIn.value && detail.value));
const spoilersOption = computed<0 | 1 | 2>(() => account.value?.user.settings.spoilersOption ?? 0);
const patchNumsOption = computed<0 | 1 | 2>(() => account.value?.user.settings.patchNumsOption ?? 0);

useSeoMeta({
  title: () => t("nav.challenges"),
  description: () => t("home.dashboard.card.challengesDesc"),
});
</script>

<template>
  <UContainer class="py-6 sm:py-8 max-w-6xl space-y-6">
    <AppPageHeader
      :title="t('nav.challenges')"
      :description="
        detail?.character.name || activeCharacter?.name
          ? t('pageHeader.clearedByCharacter', { characterName: detail?.character.name || activeCharacter?.name })
          : t('home.dashboard.card.challengesDesc')
      "
      show-character-context
    >
      <template v-if="showCharacterStatus" #links>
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
            :color="hideCleared ? 'primary' : 'neutral'"
            :variant="hideCleared ? 'solid' : 'outline'"
            size="sm"
            :icon="hideCleared ? 'i-fa-solid-eye-slash' : 'i-fa-solid-filter'"
            :aria-pressed="hideCleared"
            @click="hideCleared = !hideCleared"
          >
            {{ t("encounters.hideCleared") }}
          </UButton>
        </div>
      </template>
    </AppPageHeader>

    <!-- Section jump nav (horizontally scrollable pill bar on mobile) -->
    <nav
      :aria-label="t('nav.challenges')"
      class="-mx-4 px-4 sm:mx-0 sm:px-0 flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto xt-scroll-strip pb-1"
    >
      <UButton
        v-for="section in CHALLENGE_SECTIONS"
        :key="section.id"
        :to="`#${section.id}`"
        color="neutral"
        variant="soft"
        size="xs"
        class="rounded-full shrink-0"
      >
        {{ t(section.titleKey) }}
      </UButton>
    </nav>

    <div class="space-y-8 sm:space-y-10">
      <section
        v-for="section in CHALLENGE_SECTIONS"
        :id="section.id"
        :key="section.id"
        class="scroll-mt-20 space-y-4"
      >
        <h2 class="text-xl font-bold tracking-tight text-highlighted border-b border-default pb-2">
          {{ t(section.titleKey) }}
        </h2>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          <div
            v-for="(col, colIdx) in section.columns"
            :key="colIdx"
            class="space-y-5"
          >
            <TrackerDutyList
              v-for="group in col"
              :key="group.key"
              :title="t(group.titleKey)"
              :duties="CHALLENGE_CATEGORIES[group.key]"
              :icon="group.icon"
              :show-character-status="showCharacterStatus"
              :editable="showCharacterStatus"
              :verified-map="encountersVerified"
              :manual-ids="manualEncounterIds"
              :achievements-set="achievementsSet"
              :achievements-public="achievementsPublic"
              :spoilers-option="spoilersOption"
              :patch-nums-option="patchNumsOption"
              :hide-cleared="hideCleared"
              @toggle-manual="toggleEncounterOverride"
            />
          </div>
        </div>
      </section>
    </div>
  </UContainer>
</template>
