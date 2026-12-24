<script setup lang="ts">
const { locale, t } = useI18n();

useHead({
  htmlAttrs: {
    lang: () => locale.value,
  },
  titleTemplate: (titleChunk) => {
    const appName = t("app.name");
    if (!titleChunk) return `${appName}: ${t("app.tagline")}`;
    return titleChunk.includes(appName) ? titleChunk : `${titleChunk} · ${appName}`;
  },
});
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
