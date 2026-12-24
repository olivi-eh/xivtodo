<script setup lang="ts">
import { SITE_NEWS } from "../../shared/data/news";
import { getHoursAndMinutesRemaining } from "../../shared/utils/time";

const { t } = useI18n();
const route = useRoute();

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

const authErrorCode = computed(() => {
  const raw = route.query.authError;
  return typeof raw === "string" ? raw : null;
});

const authErrorMessage = computed(() => {
  if (!authErrorCode.value) return null;
  if (authErrorCode.value === "account_already_linked") {
    return t("banners.authAccountLinked");
  }
  if (authErrorCode.value === "link_session_mismatch") {
    return t("banners.authLinkSessionMismatch");
  }
  if (authErrorCode.value === "discord_oauth_failed") {
    return t("banners.authDiscordFailed");
  }
  return t("banners.authOAuthFailed");
});

function dismissAuthError() {
  const nextQuery = { ...route.query };
  delete nextQuery.authError;
  navigateTo({ path: route.path, query: nextQuery }, { replace: true });
}

function formatTimeRemaining(targetSec: number): string {
  const { hours, minutes } = getHoursAndMinutesRemaining(targetSec, nowSec.value);
  return `${t("shared.hoursShort", { hours })} ${t("shared.minutesShort", { minutes })}`;
}

const maintenanceBanner = computed<{ color: "info" | "warning"; message: string } | null>(() => {
  const m = SITE_NEWS.maintenance;
  const now = nowSec.value;

  if (now < m.start) {
    // Only show upcoming maintenance notice within 48 hours of start
    if (m.start - now <= 48 * 3600) {
      return {
        color: "info",
        message: t("banners.lodestoneMaintenanceSoon", {
          timeRemaining: formatTimeRemaining(m.start),
        }),
      };
    }
    return null;
  }

  if (now >= m.start && now < m.end) {
    return {
      color: "warning",
      message: t("banners.lodestoneMaintenance", {
        timeRemaining: formatTimeRemaining(m.end),
      }),
    };
  }

  if (now >= m.end && !m.updated) {
    return {
      color: "info",
      message: t("banners.lodestoneMaintenanceNotUpdated"),
    };
  }

  return null;
});
</script>

<template>
  <div v-if="authErrorMessage || maintenanceBanner" class="border-b border-default bg-elevated/40">
    <UContainer class="py-3 space-y-2">
      <UAlert
        v-if="authErrorMessage"
        color="error"
        variant="soft"
        icon="i-fa-solid-triangle-exclamation"
        :description="authErrorMessage"
        close
        @update:open="dismissAuthError"
      />

      <UAlert
        v-if="maintenanceBanner"
        :color="maintenanceBanner.color"
        variant="soft"
        icon="i-fa-solid-wrench"
        :description="maintenanceBanner.message"
      />
    </UContainer>
  </div>
</template>
