<script setup lang="ts">
import { SITE_NEWS, type CountdownType } from "../../shared/data/news";
import { formatResetCountdown } from "../../shared/utils/checklist";
import { getNextDailyReset, getNextWeeklyReset } from "../../shared/utils/resets";
import {
  formatLocalizedDateTime,
  formatRelativeTime,
  getEorzeaTime,
  getEventStatus,
} from "../../shared/utils/time";

const { t, locale } = useI18n();
const {
  updatesOpen,
  activeUpdatesTab,
  hasUnreadCountdowns,
  hasUnreadNews,
  hasAnyUnread,
  markTabSeen,
  selectUpdatesTab,
} = usePanels();

const nowMs = ref(Date.now());
const nowSec = computed(() => Math.floor(nowMs.value / 1000));
let timer: ReturnType<typeof setInterval> | null = null;

function stopTimer() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

watch(updatesOpen, (open) => {
  if (open) {
    nowMs.value = Date.now();
    markTabSeen(activeUpdatesTab.value);
    if (import.meta.client && !timer) {
      timer = setInterval(() => {
        nowMs.value = Date.now();
      }, 1000);
    }
  } else {
    stopTimer();
  }
});

onBeforeUnmount(stopTimer);

const resetUnits = computed(() => ({
  daysShort: (days: number) => t("shared.daysShort", { days }),
  hoursShort: (hours: number) => t("shared.hoursShort", { hours }),
  minutesShort: (minutes: number) => t("shared.minutesShort", { minutes }),
  secondsShort: (seconds: number) => t("shared.secondsShort", { seconds }),
}));

const dailyCountdown = computed(() =>
  formatResetCountdown(getNextDailyReset(nowSec.value), nowSec.value, false, resetUnits.value),
);

const weeklyCountdown = computed(() =>
  formatResetCountdown(getNextWeeklyReset(nowSec.value), nowSec.value, true, resetUnits.value),
);

const eorzeaTime = computed(() => getEorzeaTime(nowMs.value));

const maintenanceStatus = computed(() =>
  getEventStatus(SITE_NEWS.maintenance, nowSec.value),
);

const showMaintenance = computed(
  () => nowSec.value < SITE_NEWS.maintenance.end,
);

function typeIcon(type: CountdownType): string {
  switch (type) {
    case "patch":
      return "i-fa-solid-sparkles";
    case "keynote":
      return "i-fa-solid-tv";
    default:
      return "i-fa-solid-calendar-days";
  }
}

function statusBadgeColor(status: ReturnType<typeof getEventStatus>): "info" | "success" | "error" {
  if (status === "ended") return "error";
  if (status === "upcoming") return "info";
  return "success";
}
</script>

<template>
  <UPopover
    v-model:open="updatesOpen"
    :content="{ align: 'end', sideOffset: 8 }"
    :ui="{ content: 'w-[22rem] sm:w-[25rem] max-w-[calc(100vw-1.5rem)] p-0 overflow-hidden rounded-xl shadow-xl' }"
  >
    <UTooltip :text="t('updates.title')">
      <UChip :show="hasAnyUnread" color="primary" size="xs" inset>
        <UButton
          icon="i-fa-solid-bell"
          color="neutral"
          variant="ghost"
          size="sm"
          :aria-label="t('updates.title')"
        />
      </UChip>
    </UTooltip>

    <template #content>
      <div class="flex flex-col">
        <!-- Popover header with live Eorzea Time -->
        <div class="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2.5 border-b border-default bg-muted/40">
          <h2 class="font-display text-sm font-semibold text-highlighted">
            {{ t("updates.title") }}
          </h2>

          <ClientOnly>
            <UTooltip :text="t('updates.eorzeaTime')">
              <span class="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-mono font-medium text-primary tabular-nums">
                <UIcon name="i-fa-solid-clock" class="size-3" />
                <span>{{ t("updates.eorzeaTimeShort") }} {{ eorzeaTime.formatted }}</span>
              </span>
            </UTooltip>
          </ClientOnly>
        </div>

        <!-- Tab switcher -->
        <div
          role="tablist"
          :aria-label="t('updates.title')"
          class="grid grid-cols-2 gap-1 p-1.5 bg-muted/30 border-b border-default"
        >
          <button
            type="button"
            role="tab"
            :aria-selected="activeUpdatesTab === 'timers'"
            class="flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
            :class="
              activeUpdatesTab === 'timers'
                ? 'bg-elevated text-highlighted shadow-xs ring-1 ring-default'
                : 'text-muted hover:text-default'
            "
            @click="selectUpdatesTab('timers')"
          >
            <UIcon name="i-fa-solid-hourglass-clock" class="size-3.5" />
            <span>{{ t("updates.timersTab") }}</span>
            <span
              v-if="hasUnreadCountdowns"
              class="size-1.5 rounded-full bg-primary"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            role="tab"
            :aria-selected="activeUpdatesTab === 'news'"
            class="flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
            :class="
              activeUpdatesTab === 'news'
                ? 'bg-elevated text-highlighted shadow-xs ring-1 ring-default'
                : 'text-muted hover:text-default'
            "
            @click="selectUpdatesTab('news')"
          >
            <UIcon name="i-fa-solid-newspaper" class="size-3.5" />
            <span>{{ t("updates.newsTab") }}</span>
            <span
              v-if="hasUnreadNews"
              class="size-1.5 rounded-full bg-primary"
              aria-hidden="true"
            />
          </button>
        </div>

        <!-- Timers & countdowns tab -->
        <div
          v-if="activeUpdatesTab === 'timers'"
          role="tabpanel"
          class="p-4 space-y-4 max-h-[26rem] overflow-y-auto"
        >
          <!-- Live Daily & Weekly resets -->
          <div class="space-y-2">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-muted">
              {{ t("updates.resetsHeading") }}
            </p>
            <div class="grid grid-cols-2 gap-2.5">
              <div class="rounded-lg border border-default bg-muted/50 px-3 py-2.5">
                <p class="text-[11px] text-muted">{{ t("updates.dailyReset") }}</p>
                <ClientOnly>
                  <p class="mt-0.5 font-mono text-sm font-semibold text-highlighted tabular-nums">
                    {{ dailyCountdown }}
                  </p>
                  <template #fallback>
                    <p class="mt-0.5 font-mono text-sm font-semibold text-muted">—</p>
                  </template>
                </ClientOnly>
              </div>

              <div class="rounded-lg border border-default bg-muted/50 px-3 py-2.5">
                <p class="text-[11px] text-muted">{{ t("updates.weeklyReset") }}</p>
                <ClientOnly>
                  <p class="mt-0.5 font-mono text-sm font-semibold text-highlighted tabular-nums">
                    {{ weeklyCountdown }}
                  </p>
                  <template #fallback>
                    <p class="mt-0.5 font-mono text-sm font-semibold text-muted">—</p>
                  </template>
                </ClientOnly>
              </div>
            </div>
          </div>

          <!-- World maintenance -->
          <div
            v-if="showMaintenance"
            class="rounded-lg border border-warning/30 bg-warning/10 p-3 flex items-start gap-2.5"
          >
            <UIcon name="i-fa-solid-wrench" class="size-4 text-warning shrink-0 mt-0.5" />
            <div class="space-y-0.5 min-w-0">
              <h3 class="font-semibold text-xs text-highlighted">
                {{ t("countdowns.worldMaintenance") }}
              </h3>
              <p class="text-xs text-toned">
                <template v-if="maintenanceStatus === 'upcoming'">
                  {{ t("countdowns.starting") }}
                  <UTooltip :text="formatLocalizedDateTime(SITE_NEWS.maintenance.start, locale)">
                    <span class="font-semibold text-warning underline decoration-dotted underline-offset-2">
                      {{ formatRelativeTime(SITE_NEWS.maintenance.start, locale, nowSec) }}
                    </span>
                  </UTooltip>
                </template>
                <template v-else>
                  {{ t("countdowns.ending") }}
                  <UTooltip :text="formatLocalizedDateTime(SITE_NEWS.maintenance.end, locale)">
                    <span class="font-semibold text-warning underline decoration-dotted underline-offset-2">
                      {{ formatRelativeTime(SITE_NEWS.maintenance.end, locale, nowSec) }}
                    </span>
                  </UTooltip>
                </template>
              </p>
            </div>
          </div>

          <!-- Scheduled patches & events -->
          <div class="space-y-2">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-muted">
              {{ t("updates.eventsHeading") }}
            </p>

            <div
              v-if="SITE_NEWS.countdowns.length === 0 && !showMaintenance"
              class="py-4 text-center text-xs text-muted rounded-lg border border-dashed border-default"
            >
              {{ t("countdowns.empty") }}
            </div>

            <ul v-else class="space-y-2">
              <li
                v-for="item in SITE_NEWS.countdowns"
                :key="item.id"
                class="rounded-lg border border-default bg-muted/40 p-3"
              >
                <div class="flex items-start justify-between gap-2.5">
                  <div class="flex items-start gap-2.5 min-w-0">
                    <div class="inline-flex items-center justify-center rounded-md bg-primary/10 p-1.5 text-primary shrink-0">
                      <UIcon :name="typeIcon(item.type)" class="size-3.5" />
                    </div>
                    <div class="space-y-0.5 min-w-0">
                      <h3 class="font-semibold text-sm text-highlighted leading-snug">
                        {{ item.title }}
                      </h3>

                      <p class="text-xs text-muted">
                        <template v-if="getEventStatus(item, nowSec) === 'ended'">
                          <span class="text-error font-medium">{{ t("countdowns.eventEnded") }}</span>
                        </template>
                        <template v-else-if="getEventStatus(item, nowSec) === 'upcoming' && item.start">
                          {{ t("countdowns.available") }}
                          <UTooltip :text="formatLocalizedDateTime(item.start, locale)">
                            <span class="font-semibold text-info underline decoration-dotted underline-offset-2">
                              {{ formatRelativeTime(item.start, locale, nowSec) }}
                            </span>
                          </UTooltip>
                        </template>
                        <template v-else-if="getEventStatus(item, nowSec) === 'active' && item.end">
                          {{ t("countdowns.ending") }}
                          <UTooltip :text="formatLocalizedDateTime(item.end, locale)">
                            <span class="font-semibold text-success underline decoration-dotted underline-offset-2">
                              {{ formatRelativeTime(item.end, locale, nowSec) }}
                            </span>
                          </UTooltip>
                        </template>
                        <template v-else>
                          <span class="text-success font-medium">{{ t("countdowns.currentlyAvailable") }}</span>
                        </template>
                      </p>

                      <a
                        v-if="item.url"
                        :href="item.url"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center gap-1 text-xs text-primary hover:underline pt-0.5"
                      >
                        <span>{{ t("countdowns.moreDetails") }}</span>
                        <UIcon name="i-fa-solid-arrow-up-right-from-square" class="size-2.5" />
                      </a>
                    </div>
                  </div>

                  <UBadge
                    :color="statusBadgeColor(getEventStatus(item, nowSec))"
                    variant="subtle"
                    size="xs"
                    class="capitalize shrink-0"
                  >
                    {{ item.type }}
                  </UBadge>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <!-- News & updates tab -->
        <div
          v-else
          role="tabpanel"
          class="p-4 max-h-[26rem] overflow-y-auto"
        >
          <ol class="space-y-4">
            <li
              v-for="(entry, idx) in SITE_NEWS.news"
              :key="entry.id"
              class="border-b border-default/70 pb-4 last:border-b-0 last:pb-0 space-y-1"
            >
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="font-semibold text-sm text-highlighted">
                  {{ entry.title }}
                </h3>
                <UBadge v-if="idx === 0" color="primary" variant="subtle" size="xs">
                  {{ t("updates.latestBadge") }}
                </UBadge>
              </div>
              <p class="text-[11px] font-medium text-primary">
                {{ t("news.postedOn", { date: entry.published }) }}
              </p>
              <p class="text-xs text-toned leading-relaxed">
                <template v-for="(segment, segIdx) in entry.segments" :key="segIdx">
                  <template v-if="segment.type === 'text'">{{ segment.text }}</template>
                  <a
                    v-else-if="segment.external"
                    :href="segment.to"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-primary underline underline-offset-2 hover:opacity-80"
                  >
                    {{ segment.label }}
                  </a>
                  <NuxtLink
                    v-else
                    :to="segment.to"
                    class="text-primary underline underline-offset-2 hover:opacity-80"
                    @click="updatesOpen = false"
                  >
                    {{ segment.label }}
                  </NuxtLink>
                </template>
              </p>
            </li>
          </ol>
        </div>
      </div>
    </template>
  </UPopover>
</template>
