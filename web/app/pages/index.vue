<script setup lang="ts">
const { t } = useI18n();
const { loggedIn } = useAccount();

useSeoMeta({
  title: () => `${t("app.name")}: ${t("app.tagline")}`,
  description: () => t("app.description"),
  ogTitle: () => `${t("app.name")}: ${t("app.tagline")}`,
  ogDescription: () => t("app.description"),
});
</script>

<template>
  <HomeDashboard v-if="loggedIn" />
  <HomeLanding v-else />
</template>
