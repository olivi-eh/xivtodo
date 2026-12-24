<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <AppComingSoonPage
    :title="t('nav.profile')"
    :description="t('home.dashboard.card.profileDesc')"
    icon="i-lucide-user"
  />
</template>
