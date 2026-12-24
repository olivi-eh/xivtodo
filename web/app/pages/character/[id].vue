<script setup lang="ts">
const route = useRoute();
const { t } = useI18n();

const idParam = computed(() => String(route.params.id ?? ""));

interface PublicCharacterResponse {
  character: {
    lodestoneId: number;
    name: string;
    world: string;
    dc: string;
    avatar: string;
    portrait: string;
    totalAchievements: number;
    lastScrapedAt: number;
  };
  collections: {
    mounts: number[];
    minions: number[];
    achievements: Record<string, number>;
  };
}

const { data, error } = await useFetch<PublicCharacterResponse>(
  () => `/api/public/characters/${encodeURIComponent(idParam.value)}`,
);

if (error.value || !data.value) {
  throw createError({
    statusCode: 404,
    statusMessage: t("character.notFoundTitle"),
    message: t("character.notFoundDescription"),
  });
}

useSeoMeta({
  title: () => `${data.value?.character.name} (${data.value?.character.world}) · ${t("app.name")}`,
  description: () => t("app.description"),
  ogTitle: () => `${data.value?.character.name} · ${data.value?.character.world} (${data.value?.character.dc})`,
  ogImage: () => data.value?.character.portrait || data.value?.character.avatar || undefined,
});
</script>

<template>
  <div v-if="data" class="py-10 px-6">
    <UContainer class="max-w-2xl w-full">
      <UCard>
        <template #header>
          <div class="flex items-center gap-4">
            <img
              v-if="data.character.avatar"
              :src="data.character.avatar"
              :alt="data.character.name"
              width="56"
              height="56"
              class="size-14 rounded-full object-cover border border-default"
            >
            <div>
              <div class="flex items-center gap-2">
                <h1 class="text-xl font-semibold tracking-tight">{{ data.character.name }}</h1>
                <UBadge color="primary" variant="subtle" size="sm">
                  {{ t("character.publicBadge") }}
                </UBadge>
              </div>
              <p class="text-sm text-muted">
                {{ data.character.world }} ({{ data.character.dc }})
              </p>
            </div>
          </div>
        </template>

        <div class="grid grid-cols-3 gap-4 text-center">
          <div class="rounded-lg border border-default p-3">
            <div class="text-xs text-muted">{{ t("character.mounts") }}</div>
            <div class="text-lg font-semibold">{{ data.collections.mounts.length }}</div>
          </div>
          <div class="rounded-lg border border-default p-3">
            <div class="text-xs text-muted">{{ t("character.minions") }}</div>
            <div class="text-lg font-semibold">{{ data.collections.minions.length }}</div>
          </div>
          <div class="rounded-lg border border-default p-3">
            <div class="text-xs text-muted">{{ t("character.achievements") }}</div>
            <div class="text-lg font-semibold">{{ data.character.totalAchievements }}</div>
          </div>
        </div>
      </UCard>
    </UContainer>
  </div>
</template>
