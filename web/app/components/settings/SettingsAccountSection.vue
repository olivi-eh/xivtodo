<script setup lang="ts">
import { MAX_DISPLAY_NAME_LENGTH } from "../../../shared/schemas/settings";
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
const route = useRoute();
const toast = useToast();
const { account, refreshAccount, updateDisplayName, signOutEverywhere } = useAccount();
const { providers } = useOAuthProviders();

const displayNameInput = ref(account.value?.user.displayName ?? "");
const savingDisplayName = ref(false);

watch(
  () => account.value?.user.displayName,
  (next) => {
    if (next !== undefined) {
      displayNameInput.value = next;
    }
  },
);

const trimmedDisplayName = computed(() => displayNameInput.value.trim());
const currentDisplayName = computed(() => account.value?.user.displayName ?? "");
const isDisplayNameDirty = computed(
  () =>
    trimmedDisplayName.value.length > 0 &&
    trimmedDisplayName.value.length <= MAX_DISPLAY_NAME_LENGTH &&
    trimmedDisplayName.value !== currentDisplayName.value,
);

const linkedAccounts = computed(() => account.value?.linkedAccounts ?? []);
const defaultDisplayName = computed(() => linkedAccounts.value[0]?.providerUsername ?? "");
const canResetDisplayName = computed(
  () =>
    Boolean(defaultDisplayName.value) &&
    currentDisplayName.value !== defaultDisplayName.value,
);

async function handleSaveDisplayName() {
  if (!isDisplayNameDirty.value) return;
  savingDisplayName.value = true;
  try {
    await updateDisplayName(trimmedDisplayName.value);
    toast.add({
      title: t("settings.messages.displayNameSaved"),
      icon: "i-fa-solid-circle-check",
      color: "success",
    });
  } catch (err) {
    const parsed = parseApiError(err, t("settings.messages.displayNameSaveError"));
    toast.add({
      title: t("settings.messages.displayNameSaveError"),
      description: parsed.message,
      icon: "i-fa-solid-circle-exclamation",
      color: "error",
    });
  } finally {
    savingDisplayName.value = false;
  }
}

async function handleResetDisplayName() {
  if (!defaultDisplayName.value) return;
  displayNameInput.value = defaultDisplayName.value;
  savingDisplayName.value = true;
  try {
    await updateDisplayName(defaultDisplayName.value);
    toast.add({
      title: t("settings.messages.displayNameReset"),
      icon: "i-fa-solid-rotate-left",
      color: "success",
    });
  } catch (err) {
    const parsed = parseApiError(err, t("settings.messages.displayNameSaveError"));
    toast.add({
      title: t("settings.messages.displayNameSaveError"),
      description: parsed.message,
      icon: "i-fa-solid-circle-exclamation",
      color: "error",
    });
  } finally {
    savingDisplayName.value = false;
  }
}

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
onMounted(async () => {
  nowSec.value = Math.floor(Date.now() / 1000);

  const linked = typeof route.query.linked === "string" ? route.query.linked : null;
  if (linked) {
    await refreshAccount();
    const providerLabel = providers.value.find((p) => p.id === linked)?.label ?? linked;
    toast.add({
      title: t("settings.messages.providerLinked", { provider: providerLabel }),
      icon: "i-fa-solid-link",
      color: "success",
    });
    const nextQuery = { ...route.query };
    delete nextQuery.linked;
    await navigateTo({ path: route.path, query: nextQuery }, { replace: true });
  }
});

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
      icon: "i-fa-solid-link-slash",
      color: "success",
    });
  } catch (err) {
    const parsed = parseApiError(err, t("settings.messages.providerUnlinkError"));
    toast.add({
      title: t("settings.messages.providerUnlinkError"),
      description: parsed.message,
      icon: "i-fa-solid-circle-exclamation",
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
      icon: "i-fa-solid-shield-slash",
      color: "success",
    });
  } catch {
    toast.add({
      title: t("settings.messages.sessionRevokeError"),
      icon: "i-fa-solid-circle-exclamation",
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
    <!-- Display name -->
    <UCard>
      <template #header>
        <div>
          <h2 class="text-base font-semibold text-highlighted">
            {{ t("settings.account.displayNameHeading") }}
          </h2>
          <p class="text-xs text-muted mt-0.5">
            {{ t("settings.account.displayNameDescription") }}
          </p>
        </div>
      </template>

      <form class="space-y-4" @submit.prevent="handleSaveDisplayName">
        <UFormField
          :label="t('settings.account.displayNameLabel')"
          :description="t('settings.account.displayNameHint')"
        >
          <div class="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <UInput
              v-model="displayNameInput"
              :placeholder="defaultDisplayName || t('settings.account.displayNamePlaceholder')"
              :maxlength="MAX_DISPLAY_NAME_LENGTH"
              autocomplete="nickname"
              class="w-full sm:max-w-sm"
            />
            <div class="flex items-center gap-2 shrink-0">
              <UButton
                type="submit"
                icon="i-fa-solid-floppy-disk"
                color="primary"
                size="sm"
                :loading="savingDisplayName"
                :disabled="!isDisplayNameDirty"
              >
                {{ t("settings.account.displayNameSave") }}
              </UButton>
              <UButton
                v-if="canResetDisplayName"
                type="button"
                icon="i-fa-solid-rotate-left"
                color="neutral"
                variant="outline"
                size="sm"
                :disabled="savingDisplayName"
                @click="handleResetDisplayName"
              >
                {{ t("settings.account.displayNameReset") }}
              </UButton>
            </div>
          </div>
        </UFormField>
      </form>
    </UCard>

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
            <div class="inline-flex items-center justify-center rounded-lg bg-elevated border border-default p-2 shrink-0">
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
                {{
                  provider.available
                    ? t("settings.account.notConnected")
                    : provider.comingSoon
                      ? t("settings.account.comingSoon")
                      : t("settings.account.notConfigured")
                }}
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
                  icon="i-fa-solid-link-slash"
                  :disabled="linkedAccounts.length <= 1"
                  :loading="unlinkingProvider === provider.id"
                  @click="handleUnlinkProvider(provider.id)"
                >
                  {{ t("settings.account.unlink") }}
                </UButton>
              </UTooltip>
            </template>
            <UButton
              v-else-if="provider.available"
              :to="provider.linkPath"
              external
              color="primary"
              variant="soft"
              size="xs"
              icon="i-fa-solid-link"
            >
              {{ t("settings.account.connect") }}
            </UButton>
            <UBadge v-else color="neutral" variant="subtle" size="sm">
              {{
                provider.comingSoon
                  ? t("settings.account.comingSoon")
                  : t("settings.account.notConfigured")
              }}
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
            icon="i-fa-solid-right-from-bracket"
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
            <div class="inline-flex items-center justify-center rounded-lg bg-elevated border border-default p-2 shrink-0 mt-0.5">
              <UIcon name="i-fa-solid-laptop-mobile" class="size-4 text-muted" />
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
            icon="i-fa-solid-xmark"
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
            icon="i-fa-solid-right-from-bracket"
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
