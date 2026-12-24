<script setup lang="ts">
import { SITE_LINKS } from "../../shared/data/news";

const { t } = useI18n();
const runtimeConfig = useRuntimeConfig();

const appVersion = computed(() => runtimeConfig.public.appVersion || "v2");
const buildDate = computed(() => runtimeConfig.public.buildDate || "");
</script>

<template>
  <UFooter class="border-t border-default bg-elevated/30">
    <template #left>
      <div class="text-xs text-muted space-y-0.5 max-w-md text-center lg:text-left">
        <p>{{ t("footer.trademark") }}</p>
        <p>{{ t("footer.copyright") }}</p>
        <p>
          {{ t("footer.artworkPrefix") }}
          <a
            :href="SITE_LINKS.artist"
            target="_blank"
            rel="noopener noreferrer"
            class="underline underline-offset-2 hover:text-default"
          >
            Lumaere
          </a>
          {{ t("footer.artworkSuffix") }}
        </p>
      </div>
    </template>

    <div class="flex flex-col items-center gap-2.5">
      <NuxtLink to="/" aria-label="XIV ToDo" class="opacity-75 hover:opacity-100 transition-opacity">
        <img
          src="~/assets/img/brand.png"
          alt=""
          class="hidden dark:block h-5 w-auto"
          width="100"
          height="20"
        >
        <img
          src="~/assets/img/brand-dark.png"
          alt=""
          class="block dark:hidden h-5 w-auto"
          width="100"
          height="20"
        >
      </NuxtLink>

      <nav aria-label="Footer" class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted">
        <NuxtLink to="/help" class="hover:text-default transition-colors">
          {{ t("nav.help") }}
        </NuxtLink>
        <NuxtLink to="/privacy" class="hover:text-default transition-colors">
          {{ t("nav.privacy") }}
        </NuxtLink>
        <a
          :href="SITE_LINKS.discord"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1 hover:text-default transition-colors"
        >
          <UIcon name="i-simple-icons-discord" class="size-3.5" />
          <span>{{ t("footer.discord") }}</span>
        </a>
        <a
          :href="SITE_LINKS.github"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1 hover:text-default transition-colors"
        >
          <UIcon name="i-simple-icons-github" class="size-3.5" />
          <span>{{ t("footer.github") }}</span>
        </a>
        <a
          :href="SITE_LINKS.bluesky"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1 hover:text-default transition-colors"
        >
          <UIcon name="i-simple-icons-bluesky" class="size-3.5" />
          <span>{{ t("footer.bluesky") }}</span>
        </a>
      </nav>

      <UButton
        :to="SITE_LINKS.kofi"
        target="_blank"
        external
        icon="i-lucide-heart"
        color="primary"
        variant="link"
        size="xs"
      >
        {{ t("footer.donate") }}
      </UButton>
    </div>

    <template #right>
      <div class="text-xs text-muted text-center lg:text-right font-mono space-y-0.5">
        <p>{{ appVersion }}</p>
        <p v-if="buildDate">{{ buildDate }}</p>
      </div>
    </template>
  </UFooter>
</template>
