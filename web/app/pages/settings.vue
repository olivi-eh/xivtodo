<script setup lang="ts">
import type { TabsItem } from "@nuxt/ui";

const { t } = useI18n();
const route = useRoute();
const { loggedIn, characters } = useAccount();
const { configuredProviders } = useOAuthProviders();

const signInActions = computed(() => [
  ...configuredProviders.value.map((provider) => ({
    label: t("nav.signInWith", { provider: provider.label }),
    to: provider.loginPath,
    external: true,
    icon: provider.icon,
    color: (provider.id === "discord" ? "primary" : "neutral") as "primary" | "neutral",
    variant: (provider.id === "discord" ? "solid" : "outline") as "solid" | "outline",
  })),
  {
    label: t("error.backHome"),
    to: "/",
    icon: "i-fa-solid-house",
    color: "neutral" as const,
    variant: "ghost" as const,
  },
]);

const VALID_TABS = new Set(["characters", "preferences", "account"]);

const activeTab = computed<string>({
  get() {
    const raw = typeof route.query.tab === "string" ? route.query.tab : "characters";
    return VALID_TABS.has(raw) ? raw : "characters";
  },
  set(value: string) {
    const nextTab = VALID_TABS.has(value) ? value : "characters";
    navigateTo(
      {
        path: route.path,
        query: nextTab === "characters" ? {} : { tab: nextTab },
      },
      { replace: true },
    );
  },
});

const tabItems = computed<TabsItem[]>(() => [
  {
    label: t("settings.tabs.characters"),
    icon: "i-fa-solid-users",
    value: "characters",
    slot: "characters",
    badge: characters.value.length > 0 ? characters.value.length : undefined,
  },
  {
    label: t("settings.tabs.preferences"),
    icon: "i-fa-solid-sliders",
    value: "preferences",
    slot: "preferences",
  },
  {
    label: t("settings.tabs.account"),
    icon: "i-fa-solid-shield-check",
    value: "account",
    slot: "account",
  },
]);

useSeoMeta({
  title: () => t("settings.title"),
  description: () => t("settings.description"),
});
</script>

<template>
  <UContainer class="py-6 sm:py-8 max-w-5xl space-y-6">
    <AppPageHeader :title="t('settings.title')" :description="t('settings.description')" />

    <UCard v-if="!loggedIn" variant="subtle">
      <UEmpty
        icon="i-fa-solid-lock"
        :title="t('settings.signInRequiredTitle')"
        :description="t('settings.signInRequiredDescription')"
        :actions="signInActions"
      />
    </UCard>

    <UTabs
      v-else
      v-model="activeTab"
      :items="tabItems"
      variant="link"
      color="primary"
      class="w-full"
      :ui="{ list: 'overflow-x-auto xt-scroll-strip', content: 'pt-6' }"
    >
      <template #characters>
        <SettingsCharactersSection />
      </template>

      <template #preferences>
        <SettingsPreferencesSection />
      </template>

      <template #account>
        <SettingsAccountSection />
      </template>
    </UTabs>
  </UContainer>
</template>
