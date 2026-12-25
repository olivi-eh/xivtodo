<script setup lang="ts">
import { SITE_LINKS } from "../../shared/data/news";

const { t } = useI18n();
const runtimeConfig = useRuntimeConfig();

const appVersion = computed(() => runtimeConfig.public.appVersion || "v2");
const buildDate = computed(() => runtimeConfig.public.buildDate || "");
</script>

<template>
  <footer class="border-t border-default bg-muted/40">
    <UContainer class="py-8">
      <!-- Top band: Brand + support CTA on left, navigation & community links on right -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <NuxtLink
            to="/"
            aria-label="XIV ToDo"
            class="inline-flex items-center opacity-85 hover:opacity-100 transition-opacity w-fit"
          >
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

          <UButton
            :to="SITE_LINKS.kofi"
            target="_blank"
            external
            icon="i-fa-solid-heart"
            color="primary"
            variant="soft"
            size="xs"
            class="rounded-full w-fit"
          >
            {{ t("footer.donate") }}
          </UButton>
        </div>

        <nav
          aria-label="Footer"
          class="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm text-toned"
        >
          <NuxtLink to="/help" class="hover:text-primary transition-colors">
            {{ t("nav.help") }}
          </NuxtLink>
          <NuxtLink to="/pricing" class="hover:text-primary transition-colors">
            {{ t("nav.pricing") }}
          </NuxtLink>
          <NuxtLink to="/privacy" class="hover:text-primary transition-colors">
            {{ t("nav.privacy") }}
          </NuxtLink>
          <a
            :href="SITE_LINKS.discord"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
          >
            <UIcon name="i-fa-brands-discord" class="size-3.5" />
            <span>{{ t("footer.discord") }}</span>
          </a>
          <a
            :href="SITE_LINKS.github"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
          >
            <UIcon name="i-fa-brands-github" class="size-3.5" />
            <span>{{ t("footer.github") }}</span>
          </a>
          <a
            :href="SITE_LINKS.bluesky"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
          >
            <UIcon name="i-fa-brands-bluesky" class="size-3.5" />
            <span>{{ t("footer.bluesky") }}</span>
          </a>
        </nav>
      </div>

      <!-- Bottom band: Legal / artwork credits & build version -->
      <div class="mt-6 pt-5 border-t border-default/60 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-xs text-muted">
        <div class="space-y-1 leading-relaxed">
          <p>
            {{ t("footer.trademark") }} {{ t("footer.copyright") }}
          </p>
          <p>
            {{ t("footer.artworkPrefix") }}
            <a
              :href="SITE_LINKS.artist"
              target="_blank"
              rel="noopener noreferrer"
              class="text-toned underline underline-offset-2 hover:text-primary transition-colors"
            >Lumaere</a>
            {{ t("footer.artworkSuffix") }}
          </p>
        </div>

        <div class="flex items-center gap-2 font-mono text-[11px] text-muted shrink-0">
          <span class="rounded-md border border-default bg-elevated/70 px-2 py-0.5">
            {{ appVersion }}
          </span>
          <span v-if="buildDate">{{ buildDate }}</span>
        </div>
      </div>
    </UContainer>
  </footer>
</template>
