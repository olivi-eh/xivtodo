<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{
  error: NuxtError;
}>();

const { t } = useI18n();
const is404 = computed(() => props.error.statusCode === 404);

function handleBackHome() {
  clearError({ redirect: "/" });
}
</script>

<template>
  <UApp>
    <main class="min-h-screen flex items-center justify-center p-6">
      <UContainer class="max-w-md w-full">
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-alert-circle" class="size-5 text-error" />
              <h1 class="text-lg font-semibold">
                {{ error.statusCode }} · {{ is404 ? t("error.notFound") : t("error.generic") }}
              </h1>
            </div>
          </template>

          <p class="text-sm text-toned">
            {{ error.statusMessage || error.message }}
          </p>

          <template #footer>
            <UButton icon="i-lucide-home" color="primary" @click="handleBackHome">
              {{ t("error.backHome") }}
            </UButton>
          </template>
        </UCard>
      </UContainer>
    </main>
  </UApp>
</template>
