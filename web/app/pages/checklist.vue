<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <AppComingSoonPage
    :title="t('nav.checklist')"
    :description="t('home.dashboard.card.checklistDesc')"
    icon="i-lucide-list-checks"
  />
</template>
