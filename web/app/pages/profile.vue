<script setup lang="ts">
import {
  getLodestoneAccountSettingsUrl,
  getLodestoneCharacterUrl,
} from "../../shared/utils/lodestone";

const { t, locale } = useI18n();
const { loggedIn, hasCharacter, activeCharacter } = useAccount();
const { configuredProviders } = useOAuthProviders();

const emptyActions = computed(() =>
  !loggedIn.value
    ? configuredProviders.value.map((provider) => ({
        label: t("nav.signInWith", { provider: provider.label }),
        to: provider.loginPath,
        external: true,
        icon: provider.icon,
        color: (provider.id === "discord" ? "primary" : "neutral") as "primary" | "neutral",
        variant: (provider.id === "discord" ? "solid" : "outline") as "solid" | "outline",
      }))
    : [
        {
          label: t("home.dashboard.addCharacter"),
          to: "/settings",
          icon: "i-fa-solid-user-plus",
          color: "primary" as const,
        },
      ],
);
const {
  detail,
  loading,
  autoRefreshing,
  manualEncounterIds,
  encountersVerified,
  loadCharacterDetail,
  maybeAutoRefreshStale,
} = useActiveCharacter();

if (loggedIn.value && hasCharacter.value) {
  await loadCharacterDetail();
}

watch(
  () => [loggedIn.value, activeCharacter.value?.lodestoneId, activeCharacter.value?.lastScrapedAt],
  async ([isSignedIn, id]) => {
    if (isSignedIn && id) {
      await loadCharacterDetail();
      void maybeAutoRefreshStale();
    }
  },
);

onMounted(() => {
  if (loggedIn.value && hasCharacter.value) {
    void maybeAutoRefreshStale();
  }
});

const lodestoneAccountUrl = computed(() => getLodestoneAccountSettingsUrl(locale.value));
const lodestoneCharUrl = computed(() =>
  detail.value ? getLodestoneCharacterUrl(detail.value.character.lodestoneId, locale.value) : null,
);

useSeoMeta({
  title: () =>
    detail.value?.character.name
      ? `${detail.value.character.name} · ${t("nav.profile")}`
      : t("nav.profile"),
  description: () => t("home.dashboard.card.profileDesc"),
});
</script>

<template>
  <UContainer class="py-6 sm:py-8 max-w-6xl space-y-6">
    <AppPageHeader
      :title="t('nav.profile')"
      :description="
        detail?.character.name
          ? t('pageHeader.ofCharacter', { characterName: detail.character.name })
          : t('home.dashboard.card.profileDesc')
      "
      show-character-context
    >
      <template v-if="detail" #links>
        <div class="flex flex-wrap items-center gap-2">
          <UBadge
            v-if="autoRefreshing || detail.activeScrapeJob"
            color="primary"
            variant="subtle"
            icon="i-fa-solid-circle-notch"
          >
            {{ t("settings.characters.syncing") }}
          </UBadge>

          <UButton
            v-if="detail.character.isPublic"
            :to="`/character/${detail.character.lodestoneId}`"
            icon="i-fa-solid-globe"
            color="primary"
            variant="soft"
            size="sm"
          >
            {{ t("home.dashboard.publicProfileLink") }}
          </UButton>

          <UButton
            v-if="lodestoneCharUrl"
            :to="lodestoneCharUrl"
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
      </template>
    </AppPageHeader>

    <!-- Not signed in or no character -->
    <UCard v-if="!loggedIn || !hasCharacter" variant="subtle">
      <UEmpty
        icon="i-fa-solid-user"
        :title="!loggedIn ? t('profile.signInTitle') : t('home.dashboard.noCharactersTitle')"
        :description="
          !loggedIn ? t('profile.signInDescription') : t('home.dashboard.noCharactersDescription')
        "
        :actions="emptyActions"
      />
    </UCard>

    <!-- Loading skeleton -->
    <div v-else-if="loading && !detail" class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <USkeleton class="lg:col-span-4 h-96 rounded-xl" />
      <USkeleton class="lg:col-span-4 h-96 rounded-xl" />
      <USkeleton class="lg:col-span-4 h-96 rounded-xl" />
    </div>

    <!-- Waiting for initial scrape -->
    <UCard v-else-if="detail && !detail.character.lastScrapedAt" variant="subtle">
      <UEmpty
        icon="i-fa-solid-circle-notch"
        :title="t('home.dashboard.awaitingSync')"
        :description="t('profile.awaitingSyncDescription')"
        :actions="[
          {
            label: t('nav.settings'),
            to: '/settings',
            icon: 'i-fa-solid-gear',
            color: 'primary',
          },
        ]"
      />
    </UCard>

    <!-- Profile private on Lodestone -->
    <UAlert
      v-else-if="detail && !detail.character.profilePublic"
      color="warning"
      variant="soft"
      icon="i-fa-solid-lock"
      :title="t('profile.profilePrivateTitle')"
      :description="t('profile.profileNotPublic')"
      :actions="[
        {
          label: t('settings.characters.achievementsNotPublicLink'),
          to: lodestoneAccountUrl,
          target: '_blank',
          external: true,
          color: 'warning',
          size: 'xs',
        },
      ]"
    />

    <!-- Full profile overview -->
    <template v-else-if="detail">
      <UAlert
        v-if="detail.character.achievementsPrivate"
        color="warning"
        variant="soft"
        icon="i-fa-solid-lock"
        :description="t('profile.achievementsNotPublic')"
        :actions="[
          {
            label: t('settings.characters.achievementsNotPublicLink'),
            to: lodestoneAccountUrl,
            target: '_blank',
            external: true,
            color: 'warning',
            size: 'xs',
          },
        ]"
      />

      <TrackerProfileOverview
        :character="detail.character"
        :mounts-count="detail.collections.mounts.length"
        :minions-count="detail.collections.minions.length"
        :verified-map="encountersVerified"
        :manual-ids="manualEncounterIds"
        show-bio
      />
    </template>
  </UContainer>
</template>
