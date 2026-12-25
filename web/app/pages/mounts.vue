<script setup lang="ts">
const { t } = useI18n();
const { loggedIn, hasCharacter, activeCharacter } = useAccount();
const {
  detail,
  autoRefreshing,
  mountsSet,
  loadCharacterDetail,
  maybeAutoRefreshStale,
} = useActiveCharacter();

const { mounts, loadingMounts, ensureLoaded } = useCollectionCatalog();

await Promise.all([
  ensureLoaded("mounts"),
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
  title: () => t("nav.mounts"),
  description: () => t("home.dashboard.card.mountsDesc"),
});
</script>

<template>
  <UContainer class="py-6 sm:py-8 max-w-6xl space-y-6">
    <AppPageHeader
      :title="t('nav.mounts')"
      :description="
        detail?.character.name || activeCharacter?.name
          ? t('pageHeader.obtainedByCharacter', { characterName: detail?.character.name || activeCharacter?.name })
          : t('home.dashboard.card.mountsDesc')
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
      kind="mounts"
      :catalog="mounts"
      :loading="loadingMounts"
      :owned-ids="mountsSet"
      :show-character-status="showCharacterStatus"
    />
  </UContainer>
</template>
