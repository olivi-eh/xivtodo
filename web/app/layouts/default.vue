<script setup lang="ts">
const { t, locale, locales, setLocale } = useI18n();
const { loggedIn, account, signOut } = useAccount();

const localeItems = computed(() =>
  locales.value.map((entry) => ({
    label: entry.name ?? entry.code,
    active: entry.code === locale.value,
    onSelect: () => setLocale(entry.code),
  })),
);
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="border-b border-default bg-default/80 backdrop-blur sticky top-0 z-40">
      <UContainer class="h-14 flex items-center justify-between gap-4">
        <NuxtLink to="/" class="flex items-center gap-2 font-semibold tracking-tight">
          <UIcon name="i-lucide-sparkles" class="size-5 text-primary" />
          <span>{{ t("app.name") }}</span>
          <UBadge color="primary" variant="subtle" size="sm">v2</UBadge>
        </NuxtLink>

        <nav class="flex items-center gap-2" aria-label="Main navigation">
          <UDropdownMenu :items="[localeItems]">
            <UButton
              icon="i-lucide-languages"
              color="neutral"
              variant="ghost"
              size="sm"
              :aria-label="t('nav.language')"
            >
              {{ locale.toUpperCase() }}
            </UButton>
          </UDropdownMenu>

          <UColorModeButton />

          <template v-if="loggedIn">
            <span v-if="account?.user.displayName" class="text-xs text-muted hidden sm:inline">
              {{ account.user.displayName }}
            </span>
            <UButton
              icon="i-lucide-log-out"
              color="neutral"
              variant="outline"
              size="sm"
              @click="signOut"
            >
              {{ t("nav.signOut") }}
            </UButton>
          </template>
          <UButton
            v-else
            to="/auth/discord"
            external
            icon="i-lucide-log-in"
            color="primary"
            size="sm"
          >
            {{ t("nav.signIn") }}
          </UButton>
        </nav>
      </UContainer>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="border-t border-default py-4 text-center text-xs text-muted">
      <UContainer>
        {{ t("app.name") }} · Cloudflare Workers
      </UContainer>
    </footer>
  </div>
</template>
