<script setup lang="ts">
import { SITE_LINKS } from "../../shared/data/news";
import { getLodestoneAccountSettingsUrl, getLodestoneBaseUrl } from "../../shared/utils/lodestone";

const { t, locale } = useI18n();

const lodestoneUrl = computed(() => getLodestoneBaseUrl(locale.value));
const lodestoneAccountUrl = computed(() => getLodestoneAccountSettingsUrl(locale.value));

const tocItems = computed(() => [
  { id: "sign-in", label: t("help.signIn.header") },
  { id: "adding-characters", label: t("help.addingCharacters.header") },
  { id: "free-trial", label: t("help.freeTrial.header") },
  { id: "public-achievements", label: t("help.publicAchievements.header") },
  { id: "public-profiles", label: t("help.publicProfiles.header") },
  { id: "checklists", label: t("help.checklists.header") },
  { id: "completions", label: t("help.completions.header") },
  { id: "other-questions", label: t("help.otherQuestions.header") },
]);

const completionStates = computed(() => [
  {
    key: "verified",
    icon: "i-fa-light-badge-check",
    colorClass: "text-success",
    description: t("help.completions.stateClearedVerified"),
  },
  {
    key: "manual",
    icon: "i-fa-light-circle-check",
    colorClass: "text-success",
    description: t("help.completions.stateCleared"),
  },
  {
    key: "unknown",
    icon: "i-fa-light-circle-question",
    colorClass: "text-muted",
    description: t("help.completions.stateUnknown"),
  },
  {
    key: "incomplete",
    icon: "i-fa-light-circle",
    colorClass: "text-default",
    description: t("help.completions.stateNotCleared"),
  },
]);

useSeoMeta({
  title: () => t("help.title"),
  description: () => t("help.description"),
});
</script>

<template>
  <UContainer class="py-6 sm:py-8 max-w-5xl">
    <AppPageHeader :title="t('help.title')" :description="t('help.description')" />

    <!-- Mobile horizontal topic strip -->
    <nav
      aria-label="Help topics"
      class="mt-5 -mx-4 px-4 flex lg:hidden flex-nowrap gap-2 overflow-x-auto xt-scroll-strip pb-1"
    >
      <UButton
        v-for="item in tocItems"
        :key="item.id"
        :to="`#${item.id}`"
        color="neutral"
        variant="soft"
        size="xs"
        class="rounded-full shrink-0"
      >
        {{ item.label }}
      </UButton>
    </nav>

    <div class="mt-6 lg:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      <!-- Desktop sticky table of contents -->
      <aside class="hidden lg:block lg:col-span-3 lg:sticky lg:top-20">
        <nav aria-label="Help topics" class="rounded-xl border border-default bg-muted/40 p-4">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-muted mb-3">
            {{ t("help.contents") }}
          </p>
          <ul class="space-y-2 text-sm">
            <li v-for="item in tocItems" :key="item.id">
              <a
                :href="`#${item.id}`"
                class="block text-toned hover:text-primary transition-colors"
              >
                {{ item.label }}
              </a>
            </li>
          </ul>
        </nav>
      </aside>

      <!-- Help sections -->
      <div class="lg:col-span-9 space-y-6">
        <!-- Sign in -->
        <UCard id="sign-in" class="scroll-mt-20">
          <h2 class="text-lg font-semibold text-highlighted mb-2">
            {{ t("help.signIn.header") }}
          </h2>
          <p class="text-sm text-toned leading-relaxed">
            <i18n-t keypath="help.signIn.text" tag="span">
              <template #settings>
                <NuxtLink to="/settings" class="text-primary underline underline-offset-2">{{ t("nav.settings") }}</NuxtLink>
              </template>
            </i18n-t>
          </p>
        </UCard>

        <!-- Adding characters -->
        <UCard id="adding-characters" class="scroll-mt-20">
          <h2 class="text-lg font-semibold text-highlighted mb-2">
            {{ t("help.addingCharacters.header") }}
          </h2>
          <div class="space-y-3 text-sm text-toned leading-relaxed">
            <p>
              <i18n-t keypath="help.addingCharacters.text1" tag="span">
                <template #lodestone>
                  <a
                    :href="lodestoneUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-primary underline underline-offset-2"
                  >{{ t("shared.lodestone") }}</a>
                </template>
              </i18n-t>
            </p>
            <div class="rounded-lg border border-default bg-elevated px-3 py-2 font-mono text-xs text-highlighted overflow-x-auto">
              {{ lodestoneUrl }}character/12345/
            </div>
            <p>
              <i18n-t keypath="help.addingCharacters.text2" tag="span">
                <template #settings>
                  <NuxtLink to="/settings" class="text-primary underline underline-offset-2">{{ t("nav.settings") }}</NuxtLink>
                </template>
                <template #button>
                  <strong class="text-highlighted">{{ t("settings.characters.addButton") }}</strong>
                </template>
              </i18n-t>
            </p>
          </div>
        </UCard>

        <!-- Free trial -->
        <UCard id="free-trial" class="scroll-mt-20">
          <h2 class="text-lg font-semibold text-highlighted mb-2">
            {{ t("help.freeTrial.header") }}
          </h2>
          <p class="text-sm text-toned leading-relaxed">
            {{ t("help.freeTrial.text") }}
          </p>
        </UCard>

        <!-- Public achievements -->
        <UCard id="public-achievements" class="scroll-mt-20">
          <h2 class="text-lg font-semibold text-highlighted mb-2">
            {{ t("help.publicAchievements.header") }}
          </h2>
          <div class="space-y-3 text-sm text-toned leading-relaxed">
            <p>
              <i18n-t keypath="help.publicAchievements.text1" tag="span">
                <template #lodestone>
                  <a
                    :href="lodestoneUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-primary underline underline-offset-2"
                  >{{ t("shared.lodestone") }}</a>
                </template>
                <template #accountManagement>
                  <a
                    :href="lodestoneAccountUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-primary underline underline-offset-2"
                  >{{ t("help.publicAchievements.accountManagement") }}</a>
                </template>
                <template #achievements>
                  <strong class="text-highlighted">{{ t("help.publicAchievements.achievements") }}</strong>
                </template>
                <template #publicSetting>
                  <strong class="text-highlighted">{{ t("help.publicAchievements.publicSetting") }}</strong>
                </template>
              </i18n-t>
            </p>
            <p>
              <i18n-t keypath="help.publicAchievements.text2" tag="span">
                <template #settings>
                  <NuxtLink to="/settings" class="text-primary underline underline-offset-2">{{ t("nav.settings") }}</NuxtLink>
                </template>
              </i18n-t>
            </p>
          </div>
        </UCard>

        <!-- Public profiles -->
        <UCard id="public-profiles" class="scroll-mt-20">
          <h2 class="text-lg font-semibold text-highlighted mb-2">
            {{ t("help.publicProfiles.header") }}
          </h2>
          <p class="text-sm text-toned leading-relaxed">
            <i18n-t keypath="help.publicProfiles.text" tag="span">
              <template #settings>
                <NuxtLink to="/settings" class="text-primary underline underline-offset-2">{{ t("nav.settings") }}</NuxtLink>
              </template>
            </i18n-t>
          </p>
        </UCard>

        <!-- Checklists -->
        <UCard id="checklists" class="scroll-mt-20">
          <h2 class="text-lg font-semibold text-highlighted mb-2">
            {{ t("help.checklists.header") }}
          </h2>
          <p class="text-sm text-toned leading-relaxed">
            <i18n-t keypath="help.checklists.text" tag="span">
              <template #checklist>
                <NuxtLink to="/checklist" class="text-primary underline underline-offset-2">{{ t("nav.checklist") }}</NuxtLink>
              </template>
            </i18n-t>
          </p>
        </UCard>

        <!-- Completions -->
        <UCard id="completions" class="scroll-mt-20">
          <h2 class="text-lg font-semibold text-highlighted mb-2">
            {{ t("help.completions.header") }}
          </h2>
          <div class="space-y-3 text-sm text-toned leading-relaxed">
            <p>{{ t("help.completions.text1") }}</p>
            <p>
              <i18n-t keypath="help.completions.text2" tag="span">
                <template #settings>
                  <NuxtLink to="/settings" class="text-primary underline underline-offset-2">{{ t("nav.settings") }}</NuxtLink>
                </template>
              </i18n-t>
            </p>
            <p>{{ t("help.completions.textState") }}</p>

            <ul class="space-y-2.5 pt-1">
              <li
                v-for="state in completionStates"
                :key="state.key"
                class="rounded-lg border border-default bg-elevated/40 p-3 flex items-start gap-3"
              >
                <UIcon :name="state.icon" :class="['size-5 shrink-0 mt-0.5', state.colorClass]" />
                <div class="space-y-0.5">
                  <p :class="['font-medium text-sm', state.colorClass]">
                    {{ t("help.completions.exampleDuty") }}
                  </p>
                  <p class="text-xs text-muted">
                    {{ state.description }}
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </UCard>

        <!-- Other questions -->
        <UCard id="other-questions" class="scroll-mt-20">
          <h2 class="text-lg font-semibold text-highlighted mb-2">
            {{ t("help.otherQuestions.header") }}
          </h2>
          <p class="text-sm text-toned leading-relaxed">
            <i18n-t keypath="help.otherQuestions.text" tag="span">
              <template #here>
                <a
                  :href="SITE_LINKS.contact"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-primary underline underline-offset-2"
                >{{ t("help.otherQuestions.here") }}</a>
              </template>
              <template #discord>
                <a
                  :href="SITE_LINKS.discord"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-primary underline underline-offset-2"
                >{{ t("footer.discord") }}</a>
              </template>
              <template #bluesky>
                <a
                  :href="SITE_LINKS.bluesky"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-primary underline underline-offset-2"
                >{{ t("footer.bluesky") }}</a>
              </template>
            </i18n-t>
          </p>
        </UCard>
      </div>
    </div>
  </UContainer>
</template>
