<script setup lang="ts">
const { t } = useI18n();
const { loggedIn, hasCharacter, activeCharacter } = useAccount();
const {
  detail,
  autoRefreshing,
  minionsSet,
  loadCharacterDetail,
  maybeAutoRefreshStale,
} = useActiveCharacter();

const { minions, loadingMinions, ensureLoaded } = useCollectionCatalog();

await Promise.all([
  ensureLoaded("minions"),
  loggedIn.value && hasCharacter.value ? loadCharacterDetail() : Promise.resolve(),
]);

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

const showCharacterStatus = computed(() => Boolean(loggedIn.value && detail.value));

useSeoMeta({
  title: () => t("nav.minions"),
  description: () => t("home.dashboard.card.minionsDesc"),
});
</script>

<template>
  <UContainer class="py-6 sm:py-8 max-w-6xl space-y-6">
    <AppPageHeader
      :title="t('nav.minions')"
      :description="
        detail?.character.name || activeCharacter?.name
          ? t('pageHeader.obtainedByCharacter', { characterName: detail?.character.name || activeCharacter?.name })
          : t('home.dashboard.card.minionsDesc')
      "
      show-character-context
    >
      <template v-if="autoRefreshing || detail?.activeScrapeJob" #links>
        <UBadge
          color="primary"
          variant="subtle"
          icon="i-fa-solid-circle-notch"
        >
          {{ t("settings.characters.syncing") }}
        </UBadge>
      </template>
    </AppPageHeader>

    <TrackerCollectionBrowser
      kind="minions"
      :catalog="minions"
      :loading="loadingMinions"
      :owned-ids="minionsSet"
      :show-character-status="showCharacterStatus"
    />
  </UContainer>
</template>
