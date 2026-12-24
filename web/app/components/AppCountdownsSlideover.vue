<script setup lang="ts">
import { SITE_NEWS, type CountdownType } from "../../shared/data/news";
import {
  formatLocalizedDateTime,
  formatRelativeTime,
  getEventStatus,
} from "../../shared/utils/time";

const { t, locale } = useI18n();
const { countdownsOpen } = usePanels();

const nowSec = ref(Math.floor(Date.now() / 1000));
let timer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  nowSec.value = Math.floor(Date.now() / 1000);
  timer = setInterval(() => {
    nowSec.value = Math.floor(Date.now() / 1000);
  }, 60_000);
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});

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
  <USlideover
    v-model:open="countdownsOpen"
    side="right"
    :title="t('countdowns.title')"
    :description="t('countdowns.description')"
  >
    <template #body>
      <div class="space-y-4">
        <!-- World maintenance -->
        <UCard v-if="showMaintenance" variant="subtle">
          <div class="flex items-start gap-3">
            <UIcon name="i-fa-solid-wrench" class="size-5 text-warning shrink-0 mt-0.5" />
            <div class="space-y-1 min-w-0">
              <h3 class="font-semibold text-sm text-highlighted">
                {{ t("countdowns.worldMaintenance") }}
              </h3>
              <p class="text-xs text-muted">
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
        </UCard>

        <!-- Scheduled events and patches -->
        <div v-if="SITE_NEWS.countdowns.length === 0 && !showMaintenance" class="py-8 text-center text-sm text-muted">
          {{ t("countdowns.empty") }}
        </div>

        <ul v-else class="space-y-3">
          <li
            v-for="item in SITE_NEWS.countdowns"
            :key="item.id"
            class="rounded-lg border border-default bg-elevated/40 p-4"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-start gap-3 min-w-0">
                <UIcon :name="typeIcon(item.type)" class="size-5 text-primary shrink-0 mt-0.5" />
                <div class="space-y-1 min-w-0">
                  <h3 class="font-semibold text-sm text-highlighted">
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
                    class="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1"
                  >
                    <span>{{ t("countdowns.moreDetails") }}</span>
                    <UIcon name="i-fa-solid-arrow-up-right-from-square" class="size-3" />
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
    </template>
  </USlideover>
</template>
