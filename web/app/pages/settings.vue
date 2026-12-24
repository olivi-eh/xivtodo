<script setup lang="ts">
import type { TabsItem } from "@nuxt/ui";

const { t } = useI18n();
const route = useRoute();
const { loggedIn, characters } = useAccount();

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
    icon: "i-lucide-users",
    value: "characters",
    slot: "characters",
    badge: characters.value.length > 0 ? characters.value.length : undefined,
  },
  {
    label: t("settings.tabs.preferences"),
    icon: "i-lucide-sliders-horizontal",
    value: "preferences",
    slot: "preferences",
  },
  {
    label: t("settings.tabs.account"),
    icon: "i-lucide-shield-check",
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
  <UContainer class="py-10 max-w-5xl space-y-8">
    <AppPageHeader :title="t('settings.title')" :description="t('settings.description')" />

    <UCard v-if="!loggedIn" variant="subtle">
      <UEmpty
        icon="i-lucide-lock"
        :title="t('settings.signInRequiredTitle')"
        :description="t('settings.signInRequiredDescription')"
        :actions="[
          {
            label: t('nav.signIn'),
            to: '/auth/discord',
            external: true,
            icon: 'i-simple-icons-discord',
            color: 'primary',
          },
          {
            label: t('placeholder.backHome'),
            to: '/',
            icon: 'i-lucide-home',
            color: 'neutral',
            variant: 'outline',
          },
        ]"
      />
    </UCard>

    <UTabs
      v-else
      v-model="activeTab"
      :items="tabItems"
      variant="link"
      color="primary"
      class="w-full"
      :ui="{ content: 'pt-6' }"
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
