<script setup lang="ts">
interface Props {
  title: string;
  description?: string;
  showCharacterContext?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  description: undefined,
  showCharacterContext: false,
});

const { t } = useI18n();
const { loggedIn, hasCharacter, activeCharacter } = useAccount();
const { configuredProviders } = useOAuthProviders();

const signInActions = computed(() =>
  configuredProviders.value.map((provider) => ({
    label: t("nav.signInWith", { provider: provider.label }),
    to: provider.loginPath,
    external: true,
    icon: provider.icon,
    color: (provider.id === "discord" ? "primary" : "neutral") as "primary" | "neutral",
    variant: (provider.id === "discord" ? "solid" : "outline") as "solid" | "outline",
    size: "xs" as const,
  })),
);
</script>

<template>
  <div class="space-y-4">
    <UPageHeader :title="props.title" :description="props.description">
      <template v-if="props.showCharacterContext && activeCharacter" #headline>
        <div class="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 pl-1.5 pr-3 py-0.5 text-xs font-medium text-primary">
          <UAvatar
            v-if="activeCharacter.avatar"
            :src="activeCharacter.avatar"
            :alt="activeCharacter.name"
            size="3xs"
            class="ring-1 ring-primary/35"
          />
          <UIcon v-else name="i-fa-solid-user" class="size-3" />
          <span class="font-semibold">{{ activeCharacter.name || `#${activeCharacter.lodestoneId}` }}</span>
          <span v-if="activeCharacter.world" class="text-toned">· {{ activeCharacter.world }}</span>
        </div>
      </template>

      <template v-if="$slots.links" #links>
        <slot name="links" />
      </template>
    </UPageHeader>

    <UAlert
      v-if="props.showCharacterContext && !loggedIn"
      color="neutral"
      variant="soft"
      icon="i-fa-solid-circle-info"
      :description="t('banners.notSignedIn')"
      :actions="signInActions"
    />

    <UAlert
      v-else-if="props.showCharacterContext && !hasCharacter"
      color="neutral"
      variant="soft"
      icon="i-fa-solid-user-plus"
      :description="t('banners.noCharacters')"
      :actions="[
        {
          label: t('nav.settings'),
          to: '/settings',
          color: 'primary',
          size: 'xs',
        },
      ]"
    />
  </div>
</template>
