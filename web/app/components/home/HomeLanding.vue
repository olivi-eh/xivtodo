<script setup lang="ts">
import enEncountersImg from "~/assets/screenshots/en-encounters.png";
import frEncountersImg from "~/assets/screenshots/fr-encounters.png";
import deEncountersImg from "~/assets/screenshots/de-encounters.png";
import jaEncountersImg from "~/assets/screenshots/ja-encounters.png";
import { SITE_LINKS } from "../../../shared/data/news";

const { t, locale } = useI18n();
const { configuredProviders } = useOAuthProviders();

const encountersScreenshots: Record<string, string> = {
  en: enEncountersImg,
  fr: frEncountersImg,
  de: deEncountersImg,
  ja: jaEncountersImg,
};

const activeEncountersScreenshot = computed(
  () => encountersScreenshots[locale.value] ?? enEncountersImg,
);

const features = computed(() => [
  {
    key: "encountersQuestlines",
    icon: "i-fa-solid-swords",
    title: t("home.features.encountersQuestlines.title"),
    description: t("home.features.encountersQuestlines.description"),
  },
  {
    key: "contentCompletion",
    icon: "i-fa-solid-chart-pie",
    title: t("home.features.contentCompletion.title"),
    description: t("home.features.contentCompletion.description"),
  },
  {
    key: "dailiesWeeklies",
    icon: "i-fa-solid-list-check",
    title: t("home.features.dailiesWeeklies.title"),
    description: t("home.features.dailiesWeeklies.description"),
  },
  {
    key: "altFriendly",
    icon: "i-fa-solid-users",
    title: t("home.features.altFriendly.title"),
    description: t("home.features.altFriendly.description"),
  },
  {
    key: "spoilerFree",
    icon: "i-fa-solid-eye-slash",
    title: t("home.features.spoilerFree.title"),
    description: t("home.features.spoilerFree.description"),
  },
  {
    key: "customizable",
    icon: "i-fa-solid-sliders",
    title: t("home.features.customizable.title"),
    description: t("home.features.customizable.description"),
  },
]);
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden border-b border-default xt-hero-glow">
      <UContainer class="relative pt-12 pb-12 sm:pt-18 sm:pb-16 text-center">
        <div class="mx-auto max-w-3xl space-y-5">
          <div class="flex justify-center">
            <img
              src="~/assets/img/brand.png"
              :alt="t('app.name')"
              class="hidden dark:block h-12 sm:h-16 w-auto"
              width="320"
              height="64"
            >
            <img
              src="~/assets/img/brand-dark.png"
              :alt="t('app.name')"
              class="block dark:hidden h-12 sm:h-16 w-auto"
              width="320"
              height="64"
            >
          </div>
          <h1 class="sr-only">{{ t("app.name") }}</h1>

          <p class="font-display text-2xl sm:text-3xl font-bold tracking-tight text-highlighted text-balance">
            {{ t("home.heroHeadline") }}
          </p>

          <p class="text-sm sm:text-base text-toned leading-relaxed max-w-2xl mx-auto">
            {{ t("home.intro") }}
          </p>

          <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
            <UButton
              v-for="provider in configuredProviders"
              :key="provider.id"
              :to="provider.loginPath"
              external
              :icon="provider.icon"
              :color="provider.id === 'discord' ? 'primary' : 'neutral'"
              :variant="provider.id === 'discord' ? 'solid' : 'outline'"
              size="lg"
            >
              {{ t("nav.signInWith", { provider: provider.label }) }}
            </UButton>
            <UButton
              to="#features"
              icon="i-fa-solid-arrow-down"
              color="neutral"
              variant="ghost"
              size="lg"
            >
              {{ t("home.learnMore") }}
            </UButton>
          </div>
        </div>

        <!-- Application screenshot preview -->
        <div
          class="mt-10 sm:mt-14 mx-auto max-w-5xl"
          role="region"
          :aria-label="t('home.screenshotsLabel')"
        >
          <div class="grid grid-cols-1 md:grid-cols-12 items-end gap-4">
            <div class="hidden md:block md:col-span-3 opacity-80 hover:opacity-100 transition-opacity">
              <div class="rounded-xl border border-default bg-elevated p-1 shadow-lg">
                <img
                  src="~/assets/screenshots/en-checklist.png"
                  :alt="t('home.screenshotChecklistAlt')"
                  class="w-full rounded-lg object-cover aspect-[4/3] object-top"
                  loading="lazy"
                >
              </div>
            </div>
            <div class="md:col-span-6">
              <div class="rounded-2xl border border-primary/35 bg-elevated p-1.5 shadow-2xl ring-1 ring-primary/15">
                <img
                  :src="activeEncountersScreenshot"
                  :alt="t('home.screenshotEncountersAlt')"
                  class="w-full rounded-xl object-cover aspect-[16/10] object-top"
                >
              </div>
            </div>
            <div class="hidden md:block md:col-span-3 opacity-80 hover:opacity-100 transition-opacity">
              <div class="rounded-xl border border-default bg-elevated p-1 shadow-lg">
                <img
                  src="~/assets/screenshots/en-questlines.png"
                  :alt="t('home.screenshotQuestlinesAlt')"
                  class="w-full rounded-lg object-cover aspect-[4/3] object-top"
                  loading="lazy"
                >
              </div>
            </div>
          </div>
        </div>
      </UContainer>
    </section>

    <!-- Features -->
    <section id="features" class="py-14 sm:py-18 border-b border-default scroll-mt-16">
      <UContainer>
        <div class="max-w-2xl mb-8 sm:mb-10 space-y-2">
          <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-highlighted">
            {{ t("home.features.heading") }}
          </h2>
          <p class="text-sm sm:text-base text-toned">
            {{ t("home.features.subheading") }}
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          <UCard
            v-for="feature in features"
            :key="feature.key"
            variant="subtle"
            class="h-full transition-colors hover:ring-primary/40"
          >
            <div class="flex items-start gap-3.5">
              <div class="rounded-xl bg-primary/12 ring-1 ring-primary/20 p-2.5 text-primary shrink-0">
                <UIcon :name="feature.icon" class="size-5" />
              </div>
              <div class="space-y-1">
                <h3 class="font-semibold text-base text-highlighted">
                  {{ feature.title }}
                </h3>
                <p class="text-sm text-toned leading-relaxed">
                  {{ feature.description }}
                </p>
              </div>
            </div>
          </UCard>
        </div>
      </UContainer>
    </section>

    <!-- About -->
    <section class="py-14 sm:py-18">
      <UContainer class="max-w-4xl">
        <UCard variant="outline" class="xt-card-glow">
          <div class="flex flex-col md:flex-row items-center gap-6 sm:gap-8 p-1 sm:p-3">
            <img
              src="~/assets/img/viera.png"
              :alt="t('home.about.illustrationAlt')"
              loading="lazy"
              width="176"
              height="176"
              class="size-32 sm:size-40 rounded-full object-cover ring-4 ring-primary/20 border-2 border-primary/45 shadow-md shrink-0"
            >
            <div class="space-y-3.5 text-center md:text-left">
              <h2 class="text-2xl font-bold tracking-tight text-highlighted">
                {{ t("home.about.header") }}
              </h2>
              <p class="text-sm sm:text-base text-toned leading-relaxed">
                <i18n-t keypath="home.about.text" tag="span">
                  <template #author>
                    <a
                      :href="SITE_LINKS.author"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="text-primary font-medium underline underline-offset-2 hover:opacity-80"
                    >Olivier</a>
                  </template>
                  <template #contact>
                    <a
                      :href="SITE_LINKS.contact"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="text-primary font-medium underline underline-offset-2 hover:opacity-80"
                    >{{ t("home.about.contact") }}</a>
                  </template>
                </i18n-t>
              </p>
              <div class="pt-1">
                <UButton
                  :to="SITE_LINKS.kofi"
                  target="_blank"
                  external
                  icon="i-fa-solid-heart"
                  color="primary"
                  size="md"
                >
                  {{ t("footer.donate") }}
                </UButton>
              </div>
            </div>
          </div>
        </UCard>
      </UContainer>
    </section>
  </div>
</template>
