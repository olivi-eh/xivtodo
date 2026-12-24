<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <AppComingSoonPage
    :title="t('nav.encounters')"
    :description="t('home.dashboard.card.encountersDesc')"
    icon="i-lucide-swords"
  />
</template>
