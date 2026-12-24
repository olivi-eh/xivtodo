<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <AppComingSoonPage
    :title="t('nav.challenges')"
    :description="t('home.dashboard.card.challengesDesc')"
    icon="i-lucide-trophy"
  />
</template>
