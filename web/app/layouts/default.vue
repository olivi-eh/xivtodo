<script setup lang="ts">
const { t } = useI18n();
const { loggedIn, account, ensureAccountLoaded } = useAccount();

if (loggedIn.value) {
  await callOnce("account-bootstrap", () => ensureAccountLoaded());
}

onMounted(() => {
  if (loggedIn.value && !account.value) {
    void ensureAccountLoaded();
  }
});
</script>

<template>
  <div class="min-h-screen flex flex-col bg-default text-default">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-inverted focus:shadow-lg"
    >
      {{ t("app.skipToContent") }}
    </a>

    <AppHeader />
    <AppGlobalBanners />

    <UMain id="main-content" tabindex="-1" class="flex-1 outline-none">
      <slot />
    </UMain>

    <AppFooter />
  </div>
</template>
