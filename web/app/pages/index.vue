<script setup lang="ts">
const { data: health, status, refresh } = await useFetch("/api/health");

useSeoMeta({
  title: "XIV ToDo",
  description: "Dashboards, checklists, and progression trackers for Final Fantasy XIV.",
});
</script>

<template>
  <main class="min-h-screen flex items-center justify-center p-6">
    <UContainer class="max-w-lg w-full">
      <UCard>
        <template #header>
          <div class="flex items-center justify-between gap-4">
            <div class="flex items-center gap-2.5">
              <UIcon name="i-lucide-sparkles" class="size-5 text-primary" />
              <h1 class="text-lg font-semibold tracking-tight">XIV ToDo</h1>
              <UBadge color="primary" variant="subtle" size="sm">v2</UBadge>
            </div>
            <UColorModeButton />
          </div>
        </template>

        <div class="space-y-4">
          <p class="text-sm text-toned">
            Hello from Nuxt 4 and Nuxt UI v4 running on Cloudflare Workers.
          </p>

          <div class="rounded-lg border border-default bg-elevated/50 p-3 text-xs space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-muted">Worker status</span>
              <UBadge
                :color="health?.ok ? 'success' : 'error'"
                variant="soft"
                size="sm"
              >
                {{ health?.ok ? "Online" : "Unavailable" }}
              </UBadge>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-muted">Environment</span>
              <span class="font-mono">{{ health?.environment ?? "unknown" }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-muted">Server time</span>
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
              Refresh status
            </UButton>
          </div>
        </template>
      </UCard>
    </UContainer>
  </main>
</template>
