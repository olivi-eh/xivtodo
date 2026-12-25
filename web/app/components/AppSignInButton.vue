<script setup lang="ts">
import type { DropdownMenuItem } from "@nuxt/ui";

interface Props {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "primary" | "neutral";
  variant?: "solid" | "outline" | "soft" | "subtle";
  align?: "start" | "center" | "end";
  block?: boolean;
  compactMobile?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  size: "md",
  color: "primary",
  variant: "solid",
  align: "start",
  block: false,
  compactMobile: false,
});

const { t } = useI18n();
const { configuredProviders } = useOAuthProviders();

const signInMenuItems = computed<DropdownMenuItem[][]>(() => [
  configuredProviders.value.map((provider) => ({
    label: t("nav.signInWith", { provider: provider.label }),
    icon: provider.icon,
    to: provider.loginPath,
    external: true,
  })),
]);

const singleProvider = computed(
  () =>
    configuredProviders.value[0] ?? {
      id: "discord" as const,
      label: "Discord",
      icon: "i-fa-brands-discord",
      loginPath: "/auth/discord",
    },
);
</script>

<template>
  <UDropdownMenu
    v-if="configuredProviders.length > 1"
    :items="signInMenuItems"
    :content="{ align: props.align }"
  >
    <UButton
      :color="props.color"
      :variant="props.variant"
      :size="props.size"
      :block="props.block"
      trailing-icon="i-fa-solid-chevron-down"
    >
      <span>{{ t("nav.signInGeneric") }}</span>
    </UButton>
  </UDropdownMenu>

  <UButton
    v-else
    :to="singleProvider.loginPath"
    external
    :icon="singleProvider.icon"
    :color="props.color"
    :variant="props.variant"
    :size="props.size"
    :block="props.block"
  >
    <template v-if="props.compactMobile">
      <span class="hidden sm:inline">{{ t("nav.signInWith", { provider: singleProvider.label }) }}</span>
      <span class="sm:hidden">{{ singleProvider.label }}</span>
    </template>
    <template v-else>
      {{ t("nav.signInWith", { provider: singleProvider.label }) }}
    </template>
  </UButton>
</template>
