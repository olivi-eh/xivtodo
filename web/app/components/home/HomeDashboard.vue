<script setup lang="ts">
import { SITE_NEWS } from "../../../shared/data/news";
import { formatRelativeTime, getEventStatus } from "../../../shared/utils/time";

const { t, locale } = useI18n();
const { account, characters, hasCharacter, activeCharacter, setActiveCharacter } = useAccount();
const { openCountdowns, openNews } = usePanels();

const nowSec = ref(Math.floor(Date.now() / 1000));
onMounted(() => {
  nowSec.value = Math.floor(Date.now() / 1000);
});

const latestNews = computed(() => SITE_NEWS.news[0] ?? null);
const nextCountdown = computed(
  () => SITE_NEWS.countdowns.find((item) => getEventStatus(item, nowSec.value) !== "ended") ?? null,
);

const trackerCards = computed(() => {
  const items = [];
  if (hasCharacter.value) {
    items.push({
      to: "/profile",
      icon: "i-fa-solid-user",
      title: t("nav.profile"),
      description: t("home.dashboard.card.profileDesc"),
    });
  }
  items.push(
    {
      to: "/encounters",
      icon: "i-fa-solid-swords",
      title: t("nav.encounters"),
      description: t("home.dashboard.card.encountersDesc"),
    },
    {
      to: "/questlines",
      icon: "i-fa-solid-scroll",
      title: t("nav.questlines"),
      description: t("home.dashboard.card.questlinesDesc"),
    },
    {
      to: "/challenges",
      icon: "i-fa-solid-trophy",
      title: t("nav.challenges"),
      description: t("home.dashboard.card.challengesDesc"),
    },
    {
      to: "/checklist",
      icon: "i-fa-solid-list-check",
      title: t("nav.checklist"),
      description: t("home.dashboard.card.checklistDesc"),
    },
    {
      to: "/settings",
      icon: "i-fa-solid-gear",
      title: t("nav.settings"),
      description: t("home.dashboard.card.settingsDesc"),
    },
  );
  return items;
});
</script>

<template>
  <UContainer class="py-10 space-y-8 max-w-5xl">
    <!-- Dashboard greeting header -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-default pb-6">
      <div class="space-y-1">
        <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-highlighted">
          {{ t("home.dashboard.welcome", { name: account?.user.displayName || "Adventurer" }) }}
        </h1>
        <p class="text-sm text-muted">
          {{ t("home.dashboard.subtitle") }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UButton
          to="/settings"
          icon="i-fa-solid-users"
          color="neutral"
          variant="outline"
          size="sm"
        >
          {{ hasCharacter ? t("home.dashboard.manageCharacters") : t("home.dashboard.addCharacter") }}
        </UButton>
      </div>
    </div>

    <!-- Active character card OR onboarding empty state -->
    <UCard v-if="hasCharacter && activeCharacter" variant="subtle">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-4 min-w-0">
          <UAvatar
            v-if="activeCharacter.avatar"
            :src="activeCharacter.avatar"
            :alt="t('shared.portraitAlt', { name: activeCharacter.name || activeCharacter.lodestoneId })"
            size="3xl"
            class="ring-2 ring-primary/40"
          />
          <div v-else class="size-14 rounded-full bg-elevated border border-default flex items-center justify-center shrink-0">
            <UIcon name="i-fa-solid-user" class="size-7 text-muted" />
          </div>

          <div class="space-y-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-medium uppercase tracking-wide text-primary">
                {{ t("home.dashboard.activeCharacter") }}
              </span>
              <UBadge color="neutral" variant="soft" size="xs">
                {{ t("home.dashboard.characterCount", { count: characters.length }) }}
              </UBadge>
            </div>

            <h2 class="text-xl font-bold text-highlighted truncate">
              {{ activeCharacter.name || `#${activeCharacter.lodestoneId}` }}
            </h2>

            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              <span v-if="activeCharacter.world">
                {{ activeCharacter.world }}<template v-if="activeCharacter.dc"> ({{ activeCharacter.dc }})</template>
              </span>
              <span v-if="activeCharacter.lastScrapedAt">
                {{ t("home.dashboard.lastUpdated", { time: formatRelativeTime(activeCharacter.lastScrapedAt, locale, nowSec) }) }}
              </span>
              <span v-else>{{ t("home.dashboard.awaitingSync") }}</span>
            </div>

            <div class="flex flex-wrap items-center gap-2 pt-1">
              <UBadge
                v-if="activeCharacter.achievementsPrivate"
                color="warning"
                variant="subtle"
                size="xs"
                icon="i-fa-solid-lock"
              >
                {{ t("home.dashboard.achievementsPrivate") }}
              </UBadge>
              <UBadge
                v-if="activeCharacter.stale && activeCharacter.lastScrapedAt"
                color="info"
                variant="subtle"
                size="xs"
                icon="i-fa-solid-arrows-rotate"
              >
                {{ t("home.dashboard.dataStale") }}
              </UBadge>
              <UButton
                v-if="activeCharacter.isPublic"
                :to="`/character/${activeCharacter.lodestoneId}`"
                icon="i-fa-solid-globe"
                color="primary"
                variant="link"
                size="xs"
                class="px-0"
              >
                {{ t("home.dashboard.publicProfileLink") }}
              </UButton>
            </div>
          </div>
        </div>

        <!-- Quick alt switcher when user tracks multiple characters -->
        <div v-if="characters.length > 1" class="flex flex-wrap gap-1.5 sm:justify-end">
          <UButton
            v-for="char in characters"
            :key="char.lodestoneId"
            :color="char.lodestoneId === activeCharacter.lodestoneId ? 'primary' : 'neutral'"
            :variant="char.lodestoneId === activeCharacter.lodestoneId ? 'soft' : 'ghost'"
            size="xs"
            @click="setActiveCharacter(char.lodestoneId)"
          >
            <template v-if="char.avatar" #leading>
              <UAvatar :src="char.avatar" :alt="char.name || String(char.lodestoneId)" size="3xs" />
            </template>
            {{ char.name || `#${char.lodestoneId}` }}
          </UButton>
        </div>
      </div>
    </UCard>

    <UCard v-else variant="subtle">
      <div class="flex flex-col md:flex-row items-center gap-6 py-2">
        <img
          src="~/assets/img/altwins.png"
          :alt="t('settings.characters.emptyIllustrationAlt')"
          class="w-44 h-auto rounded-lg shrink-0"
          loading="lazy"
        >
        <div class="space-y-3 text-center md:text-left">
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t("home.dashboard.noCharactersTitle") }}
          </h2>
          <p class="text-sm text-toned max-w-xl leading-relaxed">
            {{ t("home.dashboard.noCharactersDescription") }}
          </p>
          <div class="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1">
            <UButton to="/settings" icon="i-fa-solid-user-plus" color="primary">
              {{ t("home.dashboard.addCharacter") }}
            </UButton>
            <UButton to="/help" icon="i-fa-solid-circle-question" color="neutral" variant="outline">
              {{ t("home.dashboard.readHelp") }}
            </UButton>
          </div>
        </div>
      </div>
    </UCard>

    <!-- Trackers quick-launch grid -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold text-highlighted">
        {{ t("home.dashboard.quickLinks") }}
      </h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <NuxtLink
          v-for="card in trackerCards"
          :key="card.to"
          :to="card.to"
          class="group block rounded-xl border border-default bg-elevated/40 p-5 transition-colors hover:border-primary/50 hover:bg-elevated/70 focus-visible:outline-2 focus-visible:outline-primary"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="rounded-lg bg-primary/10 p-2 text-primary">
              <UIcon :name="card.icon" class="size-5" />
            </div>
            <UIcon
              name="i-fa-solid-arrow-right"
              class="size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
            />
          </div>
          <h3 class="mt-4 font-semibold text-base text-highlighted">
            {{ card.title }}
          </h3>
          <p class="mt-1 text-sm text-toned">
            {{ card.description }}
          </p>
        </NuxtLink>
      </div>
    </section>

    <!-- Upcoming countdown & latest news preview -->
    <section class="space-y-4">
      <h2 class="text-lg font-semibold text-highlighted">
        {{ t("home.dashboard.upcomingHeading") }}
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UCard variant="outline">
          <div class="flex items-start justify-between gap-4">
            <div class="space-y-1 min-w-0">
              <div class="flex items-center gap-2 text-xs text-primary font-medium">
                <UIcon name="i-fa-solid-hourglass-clock" class="size-4" />
                <span>{{ t("countdowns.title") }}</span>
              </div>
              <p class="font-semibold text-highlighted">
                {{ nextCountdown ? nextCountdown.title : t("countdowns.empty") }}
              </p>
              <p v-if="nextCountdown?.start" class="text-xs text-muted">
                {{ t("countdowns.available") }} {{ formatRelativeTime(nextCountdown.start, locale, nowSec) }}
              </p>
            </div>
            <UButton
              color="neutral"
              variant="ghost"
              size="xs"
              trailing-icon="i-fa-solid-chevron-right"
              @click="openCountdowns"
            >
              {{ t("home.dashboard.viewAllCountdowns") }}
            </UButton>
          </div>
        </UCard>

        <UCard v-if="latestNews" variant="outline">
          <div class="flex items-start justify-between gap-4">
            <div class="space-y-1 min-w-0">
              <div class="flex items-center gap-2 text-xs text-primary font-medium">
                <UIcon name="i-fa-solid-newspaper" class="size-4" />
                <span>{{ t("news.title") }}</span>
              </div>
              <p class="font-semibold text-highlighted truncate">
                {{ latestNews.title }}
              </p>
              <p class="text-xs text-muted">
                {{ t("news.postedOn", { date: latestNews.published }) }}
              </p>
            </div>
            <UButton
              color="neutral"
              variant="ghost"
              size="xs"
              trailing-icon="i-fa-solid-chevron-right"
              @click="openNews"
            >
              {{ t("home.dashboard.viewAllNews") }}
            </UButton>
          </div>
        </UCard>
      </div>
    </section>
  </UContainer>
</template>
