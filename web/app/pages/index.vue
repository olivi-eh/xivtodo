<script setup lang="ts">
const { t } = useI18n();
const { data: health, status, refresh } = await useFetch("/api/health");
const { loggedIn, account, refreshAccount } = useAccount();

if (loggedIn.value && !account.value) {
  await refreshAccount();
}

useSeoMeta({
  title: () => t("app.name"),
  description: () => t("app.description"),
});
</script>

<template>
  <div class="py-12 px-6">
    <UContainer class="max-w-lg w-full">
      <UCard>
        <template #header>
          <div class="flex items-center justify-between gap-4">
            <div class="flex items-center gap-2.5">
              <UIcon name="i-lucide-sparkles" class="size-5 text-primary" />
              <h1 class="text-lg font-semibold tracking-tight">{{ t("app.name") }}</h1>
              <UBadge color="primary" variant="subtle" size="sm">v2</UBadge>
            </div>
          </div>
        </template>

        <div class="space-y-4">
          <p class="text-sm text-toned">
            {{ t("home.welcome") }}
          </p>

          <div v-if="loggedIn && account" class="rounded-lg border border-default bg-elevated/50 p-3 text-xs space-y-1">
            <p class="font-medium">
              {{ t("home.signedInAs", { name: account.user.displayName }) }}
            </p>
            <p class="text-muted">
              {{ t("home.trackedCharacters", { count: account.characters.length }) }}
            </p>
          </div>

          <div class="rounded-lg border border-default bg-elevated/50 p-3 text-xs space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-muted">{{ t("home.workerStatus") }}</span>
              <UBadge :color="health?.ok ? 'success' : 'error'" variant="soft" size="sm">
                {{ health?.ok ? t("home.online") : t("home.unavailable") }}
              </UBadge>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-muted">{{ t("home.environment") }}</span>
              <span class="font-mono">{{ health?.environment ?? "unknown" }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-muted">{{ t("home.serverTime") }}</span>
              <span class="font-mono">{{ health?.timestamp ?? "—" }}</span>
            </div>
          </div>
        </div>

        <template #footer>
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs text-muted">Cloudflare Workers + Nuxt UI</span>
            <UButton
              icon="i-lucide-refresh-cw"
              size="xs"
              color="neutral"
              variant="outline"
              :loading="status === 'pending'"
              @click="() => refresh()"
            >
              {{ t("home.refreshStatus") }}
            </UButton>
          </div>
        </template>
      </UCard>
    </UContainer>
  </div>
</template>
