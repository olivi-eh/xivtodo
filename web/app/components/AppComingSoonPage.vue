<script setup lang="ts">
interface Props {
  title: string;
  description: string;
  icon: string;
}

const props = defineProps<Props>();
const { t } = useI18n();
const { loggedIn } = useAccount();

useSeoMeta({
  title: () => props.title,
  description: () => props.description,
});
</script>

<template>
  <UContainer class="py-10 max-w-5xl space-y-8">
    <AppPageHeader
      :title="props.title"
      :description="props.description"
      show-character-context
    />

    <UCard variant="subtle">
      <UEmpty
        :icon="props.icon"
        :title="t('placeholder.comingSoonTitle', { page: props.title })"
        :description="t('placeholder.comingSoonDescription')"
        :actions="[
          {
            label: t('placeholder.backHome'),
            to: '/',
            icon: 'i-lucide-home',
            color: 'neutral',
            variant: 'outline',
          },
          ...(loggedIn
            ? [
                {
                  label: t('placeholder.openSettings'),
                  to: '/settings',
                  icon: 'i-lucide-settings',
                  color: 'primary' as const,
                },
              ]
            : []),
        ]"
      >
        <template #leading>
          <div class="flex flex-col items-center gap-3">
            <UBadge color="primary" variant="subtle" size="sm">
              {{ t("placeholder.badge") }}
            </UBadge>
            <div class="rounded-xl bg-primary/10 p-3 text-primary">
              <UIcon :name="props.icon" class="size-7" />
            </div>
          </div>
        </template>
      </UEmpty>
    </UCard>
  </UContainer>
</template>
