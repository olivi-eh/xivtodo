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
    <main class="min-h-screen flex items-center justify-center p-6 bg-default text-default xt-hero-glow">
      <UContainer class="max-w-md w-full">
        <UCard>
          <template #header>
            <div class="flex items-center gap-2.5">
              <UIcon
                :name="is404 ? 'i-fa-solid-compass' : 'i-fa-solid-circle-exclamation'"
                class="size-5 text-primary shrink-0"
              />
              <h1 class="text-lg font-semibold">
                {{ error.statusCode }} · {{ is404 ? t("error.notFound") : t("error.generic") }}
              </h1>
            </div>
          </template>

          <p class="text-sm text-toned leading-relaxed">
            {{ error.statusMessage || error.message }}
          </p>

          <template #footer>
            <div class="flex items-center gap-2">
              <UButton icon="i-fa-solid-house" color="primary" @click="handleBackHome">
                {{ t("error.backHome") }}
              </UButton>
              <UButton to="/help" icon="i-fa-solid-circle-question" color="neutral" variant="ghost">
                {{ t("error.openHelp") }}
              </UButton>
            </div>
          </template>
        </UCard>
      </UContainer>
    </main>
  </UApp>
</template>
