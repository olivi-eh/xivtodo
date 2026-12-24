<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <AppComingSoonPage
    :title="t('nav.questlines')"
    :description="t('home.dashboard.card.questlinesDesc')"
    icon="i-lucide-scroll-text"
  />
</template>
