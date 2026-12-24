<script setup lang="ts">
import { formatLocalizedDate, formatRelativeTime } from "../../../shared/utils/time";

interface ActiveSessionItem {
  id: string;
  deviceLabel: string;
  lastUsedAt: number;
  expiresAt: number;
  createdAt: number;
  isCurrent: boolean;
}

const { t, locale } = useI18n();
const toast = useToast();
const { account, refreshAccount, signOutEverywhere } = useAccount();

const {
  data: sessionsData,
  status: sessionsStatus,
  refresh: refreshSessions,
} = await useFetch<{ sessions: ActiveSessionItem[] }>("/api/auth/sessions");

const revokingSessionId = ref<string | null>(null);
const unlinkingProvider = ref<string | null>(null);
const signOutAllModalOpen = ref(false);
const signingOutAll = ref(false);

const nowSec = ref(Math.floor(Date.now() / 1000));
onMounted(() => {
  nowSec.value = Math.floor(Date.now() / 1000);
});

const providers = [
  { id: "discord" as const, label: "Discord", icon: "i-simple-icons-discord", available: true },
  { id: "google" as const, label: "Google", icon: "i-simple-icons-google", available: false },
  { id: "github" as const, label: "GitHub", icon: "i-simple-icons-github", available: false },
];

const linkedAccounts = computed(() => account.value?.linkedAccounts ?? []);
const sessions = computed(() => sessionsData.value?.sessions ?? []);

function getLinkedProvider(providerId: "discord" | "google" | "github") {
  return linkedAccounts.value.find((acc) => acc.provider === providerId) ?? null;
}

async function handleUnlinkProvider(providerId: "discord" | "google" | "github") {
  unlinkingProvider.value = providerId;
  try {
    await $fetch(`/api/auth/accounts/${providerId}`, { method: "DELETE" });
    await refreshAccount();
    toast.add({
      title: t("settings.messages.providerUnlinked"),
      icon: "i-lucide-unlink",
      color: "success",
    });
  } catch (err) {
    const parsed = parseApiError(err, t("settings.messages.providerUnlinkError"));
    toast.add({
      title: t("settings.messages.providerUnlinkError"),
      description: parsed.message,
      icon: "i-lucide-alert-circle",
      color: "error",
    });
  } finally {
    unlinkingProvider.value = null;
  }
}

async function handleRevokeSession(sessionId: string) {
  revokingSessionId.value = sessionId;
  try {
    await $fetch(`/api/auth/sessions/${encodeURIComponent(sessionId)}`, { method: "DELETE" });
    await refreshSessions();
    toast.add({
      title: t("settings.messages.sessionRevoked"),
      icon: "i-lucide-shield-off",
      color: "success",
    });
  } catch {
    toast.add({
      title: t("settings.messages.sessionRevokeError"),
      icon: "i-lucide-alert-circle",
      color: "error",
    });
  } finally {
    revokingSessionId.value = null;
  }
}

async function confirmSignOutEverywhere() {
  signingOutAll.value = true;
  try {
    await signOutEverywhere();
    signOutAllModalOpen.value = false;
    await navigateTo("/");
  } finally {
    signingOutAll.value = false;
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Linked OAuth accounts -->
    <UCard>
      <template #header>
        <div>
          <h2 class="text-base font-semibold text-highlighted">
            {{ t("settings.account.linkedHeading") }}
          </h2>
          <p class="text-xs text-muted mt-0.5">
            {{ t("settings.account.linkedDescription") }}
          </p>
        </div>
      </template>

      <ul class="divide-y divide-default">
        <li
          v-for="provider in providers"
          :key="provider.id"
          class="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div class="flex items-center gap-3 min-w-0">
            <div class="rounded-lg bg-elevated border border-default p-2 shrink-0">
              <UIcon :name="provider.icon" class="size-4 text-highlighted" />
            </div>
            <div class="min-w-0">
              <p class="text-sm font-semibold text-highlighted">
                {{ provider.label }}
              </p>
              <p v-if="getLinkedProvider(provider.id)" class="text-xs text-muted truncate">
                {{
                  t("settings.account.connectedAs", {
                    username: getLinkedProvider(provider.id)!.providerUsername,
                  })
                }}
                ·
                {{
                  t("settings.account.connectedSince", {
                    date: formatLocalizedDate(getLinkedProvider(provider.id)!.createdAt, locale),
                  })
                }}
              </p>
              <p v-else class="text-xs text-muted">
                {{ provider.available ? t("settings.account.notConnected") : t("settings.account.comingSoon") }}
              </p>
            </div>
          </div>

          <div class="shrink-0">
            <template v-if="getLinkedProvider(provider.id)">
              <UTooltip
                :text="linkedAccounts.length <= 1 ? t('settings.account.unlinkLastHint') : ''"
                :disabled="linkedAccounts.length > 1"
              >
                <UButton
                  color="error"
                  variant="ghost"
                  size="xs"
                  icon="i-lucide-unlink"
                  :disabled="linkedAccounts.length <= 1"
                  :loading="unlinkingProvider === provider.id"
                  @click="handleUnlinkProvider(provider.id)"
                >
                  {{ t("settings.account.unlink") }}
                </UButton>
              </UTooltip>
            </template>
            <UBadge v-else color="neutral" variant="subtle" size="sm">
              {{ t("settings.account.comingSoon") }}
            </UBadge>
          </div>
        </li>
      </ul>
    </UCard>

    <!-- Active device sessions -->
    <UCard>
      <template #header>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-base font-semibold text-highlighted">
              {{ t("settings.account.sessionsHeading") }}
            </h2>
            <p class="text-xs text-muted mt-0.5">
              {{ t("settings.account.sessionsDescription") }}
            </p>
          </div>
          <UButton
            color="error"
            variant="soft"
            size="xs"
            icon="i-lucide-log-out"
            @click="signOutAllModalOpen = true"
          >
            {{ t("settings.account.signOutEverywhere") }}
          </UButton>
        </div>
      </template>

      <div v-if="sessionsStatus === 'pending' && sessions.length === 0" class="space-y-3">
        <USkeleton class="h-12 w-full" />
        <USkeleton class="h-12 w-full" />
      </div>

      <ul v-else class="divide-y divide-default">
        <li
          v-for="session in sessions"
          :key="session.id"
          class="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div class="flex items-start gap-3 min-w-0">
            <div class="rounded-lg bg-elevated border border-default p-2 shrink-0 mt-0.5">
              <UIcon name="i-lucide-monitor-smartphone" class="size-4 text-muted" />
            </div>
            <div class="min-w-0 space-y-0.5">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-semibold text-highlighted">
                  {{ session.deviceLabel }}
                </span>
                <UBadge v-if="session.isCurrent" color="primary" variant="subtle" size="xs">
                  {{ t("settings.account.currentDevice") }}
                </UBadge>
              </div>
              <p class="text-xs text-muted">
                {{
                  t("settings.account.lastActive", {
                    time: formatRelativeTime(session.lastUsedAt, locale, nowSec),
                  })
                }}
                ·
                {{
                  t("settings.account.expires", {
                    date: formatLocalizedDate(session.expiresAt, locale),
                  })
                }}
              </p>
            </div>
          </div>

          <UButton
            v-if="!session.isCurrent"
            color="error"
            variant="ghost"
            size="xs"
            icon="i-lucide-x"
            :loading="revokingSessionId === session.id"
            @click="handleRevokeSession(session.id)"
          >
            {{ t("settings.account.revoke") }}
          </UButton>
        </li>
      </ul>
    </UCard>

    <!-- Sign out everywhere modal -->
    <UModal
      v-model:open="signOutAllModalOpen"
      :title="t('settings.account.signOutEverywhereModalTitle')"
      :description="t('settings.account.signOutEverywhereModalDescription')"
    >
      <template #footer>
        <div class="flex justify-end gap-2 w-full">
          <UButton
            color="neutral"
            variant="ghost"
            :disabled="signingOutAll"
            @click="signOutAllModalOpen = false"
          >
            {{ t("shared.cancel") }}
          </UButton>
          <UButton
            color="error"
            icon="i-lucide-log-out"
            :loading="signingOutAll"
            @click="confirmSignOutEverywhere"
          >
            {{ t("settings.account.signOutEverywhereConfirm") }}
          </UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>
