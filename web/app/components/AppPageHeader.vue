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
</script>

<template>
  <div class="space-y-4">
    <UPageHeader :title="props.title" :description="props.description">
      <template v-if="props.showCharacterContext && activeCharacter" #headline>
        <div class="inline-flex items-center gap-2 text-sm text-primary">
          <UAvatar
            v-if="activeCharacter.avatar"
            :src="activeCharacter.avatar"
            :alt="activeCharacter.name"
            size="2xs"
          />
          <span>{{ activeCharacter.name || `#${activeCharacter.lodestoneId}` }}</span>
          <span v-if="activeCharacter.world" class="text-muted">· {{ activeCharacter.world }}</span>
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
      icon="i-lucide-info"
      :description="t('banners.notSignedIn')"
      :actions="[
        {
          label: t('nav.signIn'),
          to: '/auth/discord',
          external: true,
          color: 'primary',
          size: 'xs',
        },
      ]"
    />

    <UAlert
      v-else-if="props.showCharacterContext && !hasCharacter"
      color="neutral"
      variant="soft"
      icon="i-lucide-user-plus"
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
