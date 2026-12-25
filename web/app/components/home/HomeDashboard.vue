<script setup lang="ts">
import { SITE_NEWS } from "../../../shared/data/news";
import { formatResetCountdown } from "../../../shared/utils/checklist";
import { getNextDailyReset, getNextWeeklyReset } from "../../../shared/utils/resets";
import {
  formatRelativeTime,
  getEorzeaTime,
  getEventStatus,
  getTimeOfDayPeriod,
  type TimeOfDayPeriod,
} from "../../../shared/utils/time";

const { t, locale } = useI18n();
const { account, characters, hasCharacter, activeCharacter, setActiveCharacter } = useAccount();
const { openCountdowns, openNews } = usePanels();

const nowMs = ref(Date.now());
const nowSec = computed(() => Math.floor(nowMs.value / 1000));
const timePeriod = ref<TimeOfDayPeriod | null>(null);
let timer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  nowMs.value = Date.now();
  timePeriod.value = getTimeOfDayPeriod(new Date(nowMs.value));
  timer = setInterval(() => {
    nowMs.value = Date.now();
    timePeriod.value = getTimeOfDayPeriod(new Date(nowMs.value));
  }, 15_000);
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});

const displayName = computed(() => account.value?.user.displayName || "Adventurer");

const greetingHeading = computed(() => {
  if (!timePeriod.value) {
    return t("home.dashboard.welcome", { name: displayName.value });
  }
  return t(`home.dashboard.greeting.${timePeriod.value}`, { name: displayName.value });
});

const greetingSubtitle = computed(() => {
  if (!timePeriod.value) {
    return t("home.dashboard.subtitle");
  }
  return t(`home.dashboard.subtitles.${timePeriod.value}`);
});

const resetUnits = computed(() => ({
  daysShort: (days: number) => t("shared.daysShort", { days }),
  hoursShort: (hours: number) => t("shared.hoursShort", { hours }),
  minutesShort: (minutes: number) => t("shared.minutesShort", { minutes }),
  secondsShort: (seconds: number) => t("shared.secondsShort", { seconds }),
}));

const dailyResetCountdown = computed(() =>
  formatResetCountdown(getNextDailyReset(nowSec.value), nowSec.value, false, resetUnits.value),
);

const weeklyResetCountdown = computed(() =>
  formatResetCountdown(getNextWeeklyReset(nowSec.value), nowSec.value, true, resetUnits.value),
);

const eorzeaTime = computed(() => getEorzeaTime(nowMs.value));

const latestNews = computed(() => SITE_NEWS.news[0] ?? null);
const latestNewsPreview = computed(() => {
  if (!latestNews.value) return "";
  return latestNews.value.segments
    .map((seg) => (seg.type === "text" ? seg.text : seg.label))
    .join("");
});

const nextCountdown = computed(
  () => SITE_NEWS.countdowns.find((item) => getEventStatus(item, nowSec.value) !== "ended") ?? null,
);

const nextCountdownStatus = computed(() =>
  nextCountdown.value ? getEventStatus(nextCountdown.value, nowSec.value) : null,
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
      to: "/mounts",
      icon: "i-fa-solid-horse-saddle",
      title: t("nav.mounts"),
      description: t("home.dashboard.card.mountsDesc"),
    },
    {
      to: "/minions",
      icon: "i-fa-solid-cat-space",
      title: t("nav.minions"),
      description: t("home.dashboard.card.minionsDesc"),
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
  <UContainer class="py-6 sm:py-8 space-y-6 sm:space-y-8 max-w-5xl">
    <!-- Dashboard greeting header + live reset strip -->
    <div class="space-y-4 border-b border-default pb-6">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div class="space-y-1">
          <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-highlighted">
            {{ greetingHeading }}
          </h1>
          <p class="text-sm text-muted">
            {{ greetingSubtitle }}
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

      <!-- Compact live resets & Eorzea Time pills -->
      <ClientOnly>
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <span class="inline-flex items-center gap-1.5 rounded-full border border-default bg-elevated/70 px-3 py-1 text-toned">
            <UIcon name="i-fa-solid-clock" class="size-3 text-primary" />
            <span class="text-muted">{{ t("updates.eorzeaTimeShort") }}</span>
            <span class="font-mono font-semibold text-highlighted tabular-nums">{{ eorzeaTime.formatted }}</span>
          </span>

          <span class="inline-flex items-center gap-1.5 rounded-full border border-default bg-elevated/70 px-3 py-1 text-toned">
            <span class="text-muted">{{ t("updates.dailyReset") }}</span>
            <span class="font-mono font-semibold text-highlighted tabular-nums">{{ dailyResetCountdown }}</span>
          </span>

          <span class="inline-flex items-center gap-1.5 rounded-full border border-default bg-elevated/70 px-3 py-1 text-toned">
            <span class="text-muted">{{ t("updates.weeklyReset") }}</span>
            <span class="font-mono font-semibold text-highlighted tabular-nums">{{ weeklyResetCountdown }}</span>
          </span>
        </div>
      </ClientOnly>
    </div>

    <!-- Active character card OR onboarding empty state -->
    <UCard v-if="hasCharacter && activeCharacter" variant="outline" class="xt-card-glow">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-4 min-w-0">
          <UAvatar
            v-if="activeCharacter.avatar"
            :src="activeCharacter.avatar"
            :alt="t('shared.portraitAlt', { name: activeCharacter.name || activeCharacter.lodestoneId })"
            size="3xl"
            class="ring-2 ring-primary/45 shadow-sm"
          />
          <div v-else class="size-12 rounded-full bg-primary/12 border border-primary/25 flex items-center justify-center shrink-0">
            <UIcon name="i-fa-solid-user" class="size-6 text-primary" />
          </div>

          <div class="space-y-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-primary">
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
            class="rounded-full"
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

    <UCard v-else variant="outline" class="xt-card-glow">
      <div class="flex flex-col md:flex-row items-center gap-6 py-2">
        <img
          src="~/assets/img/altwins.png"
          :alt="t('settings.characters.emptyIllustrationAlt')"
          class="w-40 sm:w-44 h-auto rounded-lg shrink-0"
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
    <section class="space-y-3.5">
      <h2 class="text-lg font-semibold text-highlighted">
        {{ t("home.dashboard.quickLinks") }}
      </h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        <NuxtLink
          v-for="card in trackerCards"
          :key="card.to"
          :to="card.to"
          class="group block rounded-xl border border-default bg-elevated/60 p-4 sm:p-5 transition-[border-color,background-color,transform] motion-safe:hover:-translate-y-0.5 hover:border-primary/50 hover:bg-elevated focus-visible:outline-2 focus-visible:outline-primary"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="inline-flex items-center justify-center rounded-xl bg-primary/12 ring-1 ring-primary/20 p-2 text-primary">
              <UIcon :name="card.icon" class="size-4.5" />
            </div>
            <UIcon
              name="i-fa-solid-arrow-right"
              class="size-3.5 text-muted transition-transform motion-safe:group-hover:translate-x-0.5 group-hover:text-primary"
            />
          </div>
          <h3 class="mt-3.5 font-semibold text-base text-highlighted">
            {{ card.title }}
          </h3>
          <p class="mt-1 text-sm text-toned leading-snug">
            {{ card.description }}
          </p>
        </NuxtLink>
      </div>
    </section>

    <!-- Upcoming countdown & latest news preview -->
    <section class="space-y-3.5">
      <h2 class="text-lg font-semibold text-highlighted">
        {{ t("home.dashboard.upcomingHeading") }}
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UCard variant="outline">
          <div class="flex items-start justify-between gap-3">
            <div class="space-y-1.5 min-w-0">
              <div class="flex items-center gap-2 text-xs text-primary font-medium">
                <UIcon name="i-fa-solid-hourglass-clock" class="size-3.5" />
                <span>{{ t("countdowns.title") }}</span>
                <UBadge
                  v-if="nextCountdown"
                  :color="nextCountdownStatus === 'upcoming' ? 'info' : 'success'"
                  variant="subtle"
                  size="xs"
                  class="capitalize"
                >
                  {{ nextCountdown.type }}
                </UBadge>
              </div>
              <p class="font-display font-semibold text-base text-highlighted">
                {{ nextCountdown ? nextCountdown.title : t("countdowns.empty") }}
              </p>
              <p v-if="nextCountdown" class="text-xs text-muted">
                <template v-if="nextCountdownStatus === 'upcoming' && nextCountdown.start">
                  {{ t("countdowns.available") }}
                  <span class="font-medium text-toned">
                    {{ formatRelativeTime(nextCountdown.start, locale, nowSec) }}
                  </span>
                </template>
                <template v-else-if="nextCountdownStatus === 'active' && nextCountdown.end">
                  {{ t("countdowns.ending") }}
                  <span class="font-medium text-toned">
                    {{ formatRelativeTime(nextCountdown.end, locale, nowSec) }}
                  </span>
                </template>
                <template v-else>
                  <span class="font-medium text-success">{{ t("countdowns.currentlyAvailable") }}</span>
                </template>
              </p>
            </div>
            <UButton
              color="neutral"
              variant="soft"
              size="xs"
              trailing-icon="i-fa-solid-chevron-right"
              class="shrink-0"
              @click="openCountdowns"
            >
              {{ t("home.dashboard.viewAllCountdowns") }}
            </UButton>
          </div>
        </UCard>

        <UCard v-if="latestNews" variant="outline">
          <div class="flex items-start justify-between gap-3">
            <div class="space-y-1.5 min-w-0">
              <div class="flex items-center gap-2 text-xs text-primary font-medium">
                <UIcon name="i-fa-solid-newspaper" class="size-3.5" />
                <span>{{ t("news.title") }}</span>
                <UBadge color="primary" variant="subtle" size="xs">
                  {{ t("updates.latestBadge") }}
                </UBadge>
              </div>
              <p class="font-display font-semibold text-base text-highlighted truncate">
                {{ latestNews.title }}
              </p>
              <p class="text-xs text-toned line-clamp-2 leading-relaxed">
                {{ latestNewsPreview }}
              </p>
              <p class="text-[11px] text-muted">
                {{ t("news.postedOn", { date: latestNews.published }) }}
              </p>
            </div>
            <UButton
              color="neutral"
              variant="soft"
              size="xs"
              trailing-icon="i-fa-solid-chevron-right"
              class="shrink-0"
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
