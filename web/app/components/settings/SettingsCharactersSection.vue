<script setup lang="ts">
import { MAX_CHARACTERS_PER_USER } from "../../../shared/schemas/characters";
import {
  getLodestoneAccountSettingsUrl,
  getLodestoneBaseUrl,
  getLodestoneCharacterUrl,
  parseLodestoneCharacterId,
} from "../../../shared/utils/lodestone";
import { formatRelativeTime } from "../../../shared/utils/time";
import type { AccountCharacterSummary, AccountScrapeJob } from "../../composables/useAccount";
import type { ScrapeJobPollResponse } from "../../composables/useScrapePoller";

const { t, locale } = useI18n();
const toast = useToast();
const requestUrl = useRequestURL();

const {
  account,
  characters,
  hasCharacter,
  activeCharacter,
  setActiveCharacter,
  refreshAccount,
} = useAccount();

const profileInput = ref("");
const inputError = ref<string | null>(null);
const adding = ref(false);
const reordering = ref(false);
const refreshingIds = ref<Set<number>>(new Set());
const verifyingIds = ref<Set<number>>(new Set());
const visibilityUpdatingIds = ref<Set<number>>(new Set());
const expandedClaimId = ref<number | null>(null);

// Removal confirmation modal state
const removeTarget = ref<AccountCharacterSummary | null>(null);
const removing = ref(false);
const removeModalOpen = computed({
  get: () => removeTarget.value !== null,
  set: (val: boolean) => {
    if (!val && !removing.value) removeTarget.value = null;
  },
});

// Active scrape jobs keyed by lodestoneId so multiple concurrent scrapes poll cleanly
const activeJobsByChar = ref<Map<number, AccountScrapeJob>>(new Map());
const pollTimers = new Map<number, ReturnType<typeof setTimeout>>();

const nowSec = ref(Math.floor(Date.now() / 1000));
let clockTimer: ReturnType<typeof setInterval> | null = null;

const lodestoneBaseUrl = computed(() => getLodestoneBaseUrl(locale.value));
const lodestoneAccountUrl = computed(() => getLodestoneAccountSettingsUrl(locale.value));
const atCharacterLimit = computed(() => characters.value.length >= MAX_CHARACTERS_PER_USER);

function clearJobTimer(lodestoneId: number) {
  const existing = pollTimers.get(lodestoneId);
  if (existing) {
    clearTimeout(existing);
    pollTimers.delete(lodestoneId);
  }
}

function setActiveJob(job: AccountScrapeJob) {
  const next = new Map(activeJobsByChar.value);
  next.set(job.lodestoneId, job);
  activeJobsByChar.value = next;
}

function removeActiveJob(lodestoneId: number) {
  const next = new Map(activeJobsByChar.value);
  next.delete(lodestoneId);
  activeJobsByChar.value = next;
}

function startPollingJob(job: AccountScrapeJob) {
  setActiveJob(job);
  clearJobTimer(job.lodestoneId);

  let attempts = 0;
  const maxAttempts = 60;

  const tick = async () => {
    attempts += 1;
    try {
      const res = await $fetch<ScrapeJobPollResponse>(
        `/api/scrape-jobs/${encodeURIComponent(job.id)}`,
      );
      setActiveJob(res.job);

      if (res.job.status === "done" || res.job.status === "failed") {
        clearJobTimer(job.lodestoneId);
        removeActiveJob(job.lodestoneId);

        const updated = await refreshAccount();
        const syncedChar = updated?.characters.find((c) => c.lodestoneId === job.lodestoneId);
        const charLabel = syncedChar?.name || res.character?.name || `#${job.lodestoneId}`;

        if (res.job.status === "done") {
          if (syncedChar?.achievementsPrivate) {
            toast.add({
              title: t("settings.messages.characterSyncedPrivate", { name: charLabel }),
              icon: "i-fa-solid-triangle-exclamation",
              color: "warning",
            });
          } else {
            toast.add({
              title: t("settings.messages.characterSynced", { name: charLabel }),
              icon: "i-fa-solid-circle-check",
              color: "success",
            });
          }
        } else {
          toast.add({
            title: t("settings.messages.characterSyncFailed"),
            description: res.job.errorMessage ?? undefined,
            icon: "i-fa-solid-circle-exclamation",
            color: "error",
          });
        }
        return;
      }
    } catch {
      clearJobTimer(job.lodestoneId);
      removeActiveJob(job.lodestoneId);
      return;
    }

    if (attempts < maxAttempts) {
      pollTimers.set(job.lodestoneId, setTimeout(tick, 2500));
    } else {
      clearJobTimer(job.lodestoneId);
    }
  };

  pollTimers.set(job.lodestoneId, setTimeout(tick, 2000));
}

onMounted(() => {
  nowSec.value = Math.floor(Date.now() / 1000);
  clockTimer = setInterval(() => {
    nowSec.value = Math.floor(Date.now() / 1000);
  }, 60_000);

  for (const job of account.value?.activeScrapeJobs ?? []) {
    if (job.status === "queued" || job.status === "running") {
      startPollingJob(job);
    }
  }
});

onBeforeUnmount(() => {
  if (clockTimer) clearInterval(clockTimer);
  for (const id of pollTimers.keys()) {
    clearJobTimer(id);
  }
});

function getActiveJob(lodestoneId: number): AccountScrapeJob | null {
  return activeJobsByChar.value.get(lodestoneId) ?? null;
}

async function handleAddCharacter() {
  inputError.value = null;
  const parsedId = parseLodestoneCharacterId(profileInput.value);
  if (!parsedId) {
    inputError.value = t("settings.characters.invalidUrl");
    return;
  }

  adding.value = true;
  try {
    const res = await $fetch<{
      alreadyTracked: boolean;
      scrapeJob: AccountScrapeJob | null;
      character: { name: string } | null;
    }>("/api/characters", {
      method: "POST",
      body: { lodestoneId: parsedId },
    });

    profileInput.value = "";
    await refreshAccount();

    if (res.alreadyTracked && !res.scrapeJob) {
      toast.add({
        title: t("settings.messages.characterAlreadyTracked"),
        icon: "i-fa-solid-circle-info",
        color: "info",
      });
    } else if (res.scrapeJob) {
      startPollingJob(res.scrapeJob);
      toast.add({
        title: t("settings.messages.characterAdded"),
        icon: "i-fa-solid-circle-notch",
        color: "primary",
      });
    } else {
      toast.add({
        title: t("settings.messages.characterSynced", {
          name: res.character?.name || `#${parsedId}`,
        }),
        icon: "i-fa-solid-circle-check",
        color: "success",
      });
    }
  } catch (err) {
    const parsed = parseApiError(err, t("settings.messages.characterAddError"));
    const title =
      parsed.code === "MAX_CHARACTERS_REACHED"
        ? t("settings.messages.characterLimitReached", { max: MAX_CHARACTERS_PER_USER })
        : t("settings.messages.characterAddError");
    toast.add({
      title,
      description: parsed.code === "MAX_CHARACTERS_REACHED" ? undefined : parsed.message,
      icon: "i-fa-solid-circle-exclamation",
      color: "error",
    });
  } finally {
    adding.value = false;
  }
}

async function handleRefreshCharacter(char: AccountCharacterSummary) {
  refreshingIds.value.add(char.lodestoneId);
  try {
    const res = await $fetch<{ scrapeJob: AccountScrapeJob; deduplicated: boolean }>(
      `/api/characters/${char.lodestoneId}/refresh`,
      { method: "POST" },
    );
    startPollingJob(res.scrapeJob);
    toast.add({
      title: t("settings.messages.characterRefreshQueued", {
        name: char.name || `#${char.lodestoneId}`,
      }),
      icon: "i-fa-solid-arrows-rotate",
      color: "primary",
    });
  } catch (err) {
    const parsed = parseApiError(err, t("settings.messages.characterRefreshError"));
    toast.add({
      title:
        parsed.code === "REFRESH_COOLDOWN"
          ? t("settings.messages.characterRefreshCooldown")
          : t("settings.messages.characterRefreshError"),
      description: parsed.message,
      icon: "i-fa-solid-clock",
      color: parsed.code === "REFRESH_COOLDOWN" ? "warning" : "error",
    });
  } finally {
    refreshingIds.value.delete(char.lodestoneId);
  }
}

async function handleMoveCharacter(index: number, direction: -1 | 1) {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= characters.value.length || reordering.value) return;

  const ids = characters.value.map((c) => c.lodestoneId);
  const [moved] = ids.splice(index, 1);
  if (moved === undefined) return;
  ids.splice(targetIndex, 0, moved);

  reordering.value = true;
  try {
    await $fetch("/api/characters/order", {
      method: "PATCH",
      body: { lodestoneIds: ids },
    });
    await refreshAccount();
    toast.add({
      title: t("settings.messages.characterReordered"),
      icon: "i-fa-solid-check",
      color: "success",
    });
  } catch {
    toast.add({
      title: t("settings.messages.characterReorderError"),
      icon: "i-fa-solid-circle-exclamation",
      color: "error",
    });
  } finally {
    reordering.value = false;
  }
}

async function confirmRemoveCharacter() {
  const target = removeTarget.value;
  if (!target) return;

  removing.value = true;
  try {
    await $fetch(`/api/characters/${target.lodestoneId}`, { method: "DELETE" });
    clearJobTimer(target.lodestoneId);
    removeTarget.value = null;
    await refreshAccount();
    toast.add({
      title: t("settings.messages.characterRemoved", {
        name: target.name || `#${target.lodestoneId}`,
      }),
      icon: "i-fa-solid-trash-can",
      color: "success",
    });
  } catch {
    toast.add({
      title: t("settings.messages.characterRemoveError", {
        name: target.name || `#${target.lodestoneId}`,
      }),
      icon: "i-fa-solid-circle-exclamation",
      color: "error",
    });
  } finally {
    removing.value = false;
  }
}

async function copyText(value: string, successKey: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.add({
      title: t(successKey),
      icon: "i-fa-solid-clipboard-check",
      color: "success",
    });
  } catch {
    // Fallback ignored when clipboard API is blocked
  }
}

async function handleVerifyClaim(char: AccountCharacterSummary) {
  verifyingIds.value.add(char.lodestoneId);
  try {
    const res = await $fetch<{ verified: boolean }>(
      `/api/characters/${char.lodestoneId}/verify-claim`,
      { method: "POST" },
    );
    if (res.verified) {
      await refreshAccount();
      expandedClaimId.value = null;
      toast.add({
        title: t("settings.messages.claimVerified", {
          name: char.name || `#${char.lodestoneId}`,
        }),
        icon: "i-fa-solid-badge-check",
        color: "success",
      });
    } else {
      toast.add({
        title: t("settings.messages.claimNotFound"),
        icon: "i-fa-solid-magnifying-glass-minus",
        color: "warning",
      });
    }
  } catch (err) {
    const parsed = parseApiError(err, t("settings.messages.claimError"));
    toast.add({
      title: t("settings.messages.claimError"),
      description: parsed.message,
      icon: "i-fa-solid-circle-exclamation",
      color: "error",
    });
  } finally {
    verifyingIds.value.delete(char.lodestoneId);
  }
}

async function handleTogglePublic(char: AccountCharacterSummary, nextPublic: boolean) {
  visibilityUpdatingIds.value.add(char.lodestoneId);
  try {
    await $fetch(`/api/characters/${char.lodestoneId}/visibility`, {
      method: "PATCH",
      body: { isPublic: nextPublic },
    });
    await refreshAccount();
    toast.add({
      title: t("settings.messages.visibilityUpdated"),
      icon: nextPublic ? "i-fa-solid-globe" : "i-fa-solid-lock",
      color: "success",
    });
  } catch (err) {
    const parsed = parseApiError(err, t("settings.messages.visibilityError"));
    toast.add({
      title: t("settings.messages.visibilityError"),
      description: parsed.message,
      icon: "i-fa-solid-circle-exclamation",
      color: "error",
    });
  } finally {
    visibilityUpdatingIds.value.delete(char.lodestoneId);
  }
}

function publicProfileUrl(lodestoneId: number): string {
  return `${requestUrl.origin}/character/${lodestoneId}`;
}
</script>

<template>
  <div class="space-y-6">
    <!-- Add a character -->
    <UCard>
      <template #header>
        <div class="flex items-center justify-between gap-4">
          <div>
            <h2 class="text-base font-semibold text-highlighted">
              {{ t("settings.characters.addHeading") }}
            </h2>
            <p class="text-xs text-muted mt-0.5">
              {{ t("settings.characters.addDescription") }}
            </p>
          </div>
          <UBadge :color="atCharacterLimit ? 'warning' : 'neutral'" variant="subtle" size="sm">
            {{ t("settings.characters.limitBadge", { count: characters.length, max: MAX_CHARACTERS_PER_USER }) }}
          </UBadge>
        </div>
      </template>

      <form class="space-y-4" @submit.prevent="handleAddCharacter">
        <UFormField
          :label="t('settings.characters.profileUrlLabel')"
          :error="inputError ?? undefined"
          name="lodestoneUrl"
        >
          <template #hint>
            <i18n-t keypath="settings.characters.profileUrlHint" tag="span" class="text-xs text-muted">
              <template #lodestone>
                <a
                  :href="`${lodestoneBaseUrl}character/`"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-primary underline underline-offset-2"
                >
                  {{ t("shared.lodestone") }}
                </a>
              </template>
            </i18n-t>
          </template>

          <div class="flex flex-col sm:flex-row sm:items-stretch gap-2.5">
            <UInput
              v-model="profileInput"
              :placeholder="`${lodestoneBaseUrl}character/12345/`"
              :disabled="adding || atCharacterLimit"
              icon="i-fa-solid-link"
              class="flex-1"
              @update:model-value="inputError = null"
            />
            <UButton
              type="submit"
              icon="i-fa-solid-user-plus"
              color="primary"
              :loading="adding"
              :disabled="!profileInput.trim() || atCharacterLimit"
            >
              {{ adding ? t("settings.characters.adding") : t("settings.characters.addButton") }}
            </UButton>
          </div>
        </UFormField>
      </form>
    </UCard>

    <!-- Tracked characters list -->
    <UCard>
      <template #header>
        <h2 class="text-base font-semibold text-highlighted">
          {{ t("settings.characters.listHeading") }}
        </h2>
      </template>

      <div v-if="!hasCharacter" class="py-6 flex flex-col items-center text-center gap-4">
        <p class="text-sm text-toned">
          {{ t("settings.characters.emptyDescription") }}
        </p>
        <img
          src="~/assets/img/altwins.png"
          :alt="t('settings.characters.emptyIllustrationAlt')"
          class="w-56 h-auto rounded-lg"
          loading="lazy"
        >
      </div>

      <ul v-else class="divide-y divide-default">
        <li
          v-for="(char, index) in characters"
          :key="char.lodestoneId"
          class="py-5 first:pt-0 last:pb-0 space-y-4"
        >
          <!-- Character summary + controls -->
          <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div class="flex items-start gap-3.5 min-w-0">
              <UAvatar
                v-if="char.avatar"
                :src="char.avatar"
                :alt="t('shared.portraitAlt', { name: char.name || char.lodestoneId })"
                size="xl"
              />
              <div
                v-else
                class="size-11 rounded-full bg-elevated border border-default flex items-center justify-center shrink-0"
              >
                <UIcon name="i-fa-solid-user" class="size-5 text-muted" />
              </div>

              <div class="min-w-0 space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-semibold text-highlighted truncate">
                    {{ char.name || `#${char.lodestoneId}` }}
                  </span>
                  <span v-if="char.world" class="text-xs text-muted">
                    {{ char.world }}<template v-if="char.dc"> ({{ char.dc }})</template>
                  </span>
                  <UBadge
                    v-if="activeCharacter?.lodestoneId === char.lodestoneId"
                    color="primary"
                    variant="subtle"
                    size="xs"
                  >
                    {{ t("settings.characters.activeBadge") }}
                  </UBadge>
                  <UButton
                    v-else
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    @click="setActiveCharacter(char.lodestoneId)"
                  >
                    {{ t("settings.characters.setActive") }}
                  </UButton>
                </div>

                <!-- Sync / health status -->
                <div class="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    v-if="getActiveJob(char.lodestoneId)"
                    class="inline-flex items-center gap-1.5 text-primary font-medium"
                  >
                    <UIcon name="i-fa-solid-circle-notch" class="size-3.5 animate-spin" />
                    {{
                      getActiveJob(char.lodestoneId)?.status === "running"
                        ? t("settings.characters.syncing")
                        : t("settings.characters.queued")
                    }}
                  </span>

                  <UBadge
                    v-else-if="char.isInvalid"
                    color="error"
                    variant="subtle"
                    size="xs"
                    icon="i-fa-solid-circle-exclamation"
                  >
                    {{ t("settings.characters.notFound") }}
                  </UBadge>

                  <span v-else-if="char.lastScrapedAt" class="text-muted">
                    {{
                      t("settings.characters.lastUpdated", {
                        time: formatRelativeTime(char.lastScrapedAt, locale, nowSec),
                      })
                    }}
                  </span>

                  <span v-else class="text-muted">
                    {{ t("settings.characters.neverSynced") }}
                  </span>

                  <template v-if="char.achievementsPrivate && !getActiveJob(char.lodestoneId)">
                    <UBadge color="warning" variant="subtle" size="xs" icon="i-fa-solid-lock">
                      {{ t("settings.characters.achievementsNotPublic") }}
                    </UBadge>
                    <a
                      :href="lodestoneAccountUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="text-warning underline underline-offset-2 hover:opacity-80"
                    >
                      {{ t("settings.characters.achievementsNotPublicLink") }}
                    </a>
                  </template>
                </div>
              </div>
            </div>

            <!-- Action toolbar -->
            <div class="flex items-center gap-1 shrink-0">
              <template v-if="characters.length > 1">
                <UTooltip :text="t('settings.characters.moveUp')">
                  <UButton
                    icon="i-fa-solid-arrow-up"
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    :disabled="index === 0 || reordering"
                    :aria-label="`${t('settings.characters.moveUp')} ${char.name || char.lodestoneId}`"
                    @click="handleMoveCharacter(index, -1)"
                  />
                </UTooltip>
                <UTooltip :text="t('settings.characters.moveDown')">
                  <UButton
                    icon="i-fa-solid-arrow-down"
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    :disabled="index === characters.length - 1 || reordering"
                    :aria-label="`${t('settings.characters.moveDown')} ${char.name || char.lodestoneId}`"
                    @click="handleMoveCharacter(index, 1)"
                  />
                </UTooltip>
              </template>

              <UTooltip :text="t('settings.characters.refresh')">
                <UButton
                  icon="i-fa-solid-arrows-rotate"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  :loading="refreshingIds.has(char.lodestoneId)"
                  :disabled="Boolean(getActiveJob(char.lodestoneId))"
                  :aria-label="`${t('settings.characters.refresh')} ${char.name || char.lodestoneId}`"
                  @click="handleRefreshCharacter(char)"
                />
              </UTooltip>

              <UTooltip :text="t('settings.characters.openLodestone')">
                <UButton
                  :to="getLodestoneCharacterUrl(char.lodestoneId, locale)"
                  target="_blank"
                  external
                  icon="i-fa-solid-arrow-up-right-from-square"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  :aria-label="`${t('settings.characters.openLodestone')} ${char.name || char.lodestoneId}`"
                />
              </UTooltip>

              <UTooltip :text="t('settings.characters.remove')">
                <UButton
                  icon="i-fa-solid-trash-can"
                  color="error"
                  variant="ghost"
                  size="xs"
                  :aria-label="`${t('settings.characters.remove')} ${char.name || char.lodestoneId}`"
                  @click="removeTarget = char"
                />
              </UTooltip>
            </div>
          </div>

          <!-- Public profile & claim-code verification box -->
          <div class="rounded-lg border border-default bg-elevated/40 p-3.5 space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="flex items-center gap-2 text-xs font-medium text-highlighted">
                <UIcon
                  :name="char.isVerifiedOwner ? 'i-fa-solid-badge-check' : 'i-fa-solid-globe'"
                  :class="char.isVerifiedOwner ? 'size-4 text-primary' : 'size-4 text-muted'"
                />
                <span>{{ t("settings.characters.claim.heading") }}</span>
                <UBadge
                  v-if="char.isVerifiedOwner"
                  color="success"
                  variant="subtle"
                  size="xs"
                >
                  {{ t("settings.characters.claim.verifiedBadge") }}
                </UBadge>
              </div>

              <div v-if="char.isVerifiedOwner" class="flex flex-wrap items-center gap-3">
                <USwitch
                  :model-value="char.isPublic"
                  :loading="visibilityUpdatingIds.has(char.lodestoneId)"
                  :label="t('settings.characters.claim.publicToggleLabel')"
                  size="sm"
                  @update:model-value="(val: boolean) => handleTogglePublic(char, val)"
                />
              </div>

              <UButton
                v-else
                size="xs"
                color="neutral"
                variant="outline"
                :icon="expandedClaimId === char.lodestoneId ? 'i-fa-solid-chevron-up' : 'i-fa-solid-shield-check'"
                @click="expandedClaimId = expandedClaimId === char.lodestoneId ? null : char.lodestoneId"
              >
                {{ t("settings.characters.claim.verifyButton") }}
              </UButton>
            </div>

            <!-- Public profile link actions when verified & enabled -->
            <div
              v-if="char.isVerifiedOwner && char.isPublic"
              class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-default/60 text-xs"
            >
              <span class="text-muted">{{ t("settings.characters.claim.publicToggleHint") }}</span>
              <div class="flex items-center gap-2">
                <UButton
                  :to="`/character/${char.lodestoneId}`"
                  icon="i-fa-solid-arrow-up-right-from-square"
                  color="primary"
                  variant="soft"
                  size="xs"
                >
                  {{ t("settings.characters.claim.viewPublic") }}
                </UButton>
                <UButton
                  icon="i-fa-solid-copy"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  @click="copyText(publicProfileUrl(char.lodestoneId), 'settings.messages.publicLinkCopied')"
                >
                  {{ t("settings.characters.claim.copyPublicLink") }}
                </UButton>
              </div>
            </div>

            <!-- Claim verification instructions when expanded -->
            <div
              v-if="!char.isVerifiedOwner && expandedClaimId === char.lodestoneId && account?.user.claimCode"
              class="pt-2 border-t border-default/60 space-y-3 text-xs"
            >
              <p class="text-toned leading-relaxed">
                {{ t("settings.characters.claim.unverifiedHint") }}
              </p>

              <div class="flex flex-col sm:flex-row sm:items-center gap-2">
                <div class="flex-1 flex items-center justify-between gap-2 rounded-md border border-default bg-default px-3 py-1.5 font-mono text-highlighted">
                  <span class="truncate">{{ account.user.claimCode }}</span>
                  <UButton
                    icon="i-fa-solid-copy"
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    :aria-label="t('settings.characters.claim.copyCode')"
                    @click="copyText(account.user.claimCode, 'settings.messages.claimCodeCopied')"
                  />
                </div>
                <UButton
                  icon="i-fa-solid-badge-check"
                  color="primary"
                  size="sm"
                  :loading="verifyingIds.has(char.lodestoneId)"
                  @click="handleVerifyClaim(char)"
                >
                  {{
                    verifyingIds.has(char.lodestoneId)
                      ? t("settings.characters.claim.verifying")
                      : t("settings.characters.claim.verifyButton")
                  }}
                </UButton>
              </div>
            </div>
          </div>
        </li>
      </ul>
    </UCard>

    <!-- Remove character confirmation modal -->
    <UModal
      v-model:open="removeModalOpen"
      :title="
        removeTarget
          ? t('settings.characters.removeModalTitle', {
              name: removeTarget.name || `#${removeTarget.lodestoneId}`,
            })
          : ''
      "
      :description="
        removeTarget
          ? t('settings.characters.removeModalDescription', {
              name: removeTarget.name || `#${removeTarget.lodestoneId}`,
            })
          : ''
      "
    >
      <template #footer>
        <div class="flex justify-end gap-2 w-full">
          <UButton
            color="neutral"
            variant="ghost"
            :disabled="removing"
            @click="removeModalOpen = false"
          >
            {{ t("shared.cancel") }}
          </UButton>
          <UButton
            color="error"
            icon="i-fa-solid-trash-can"
            :loading="removing"
            @click="confirmRemoveCharacter"
          >
            {{ t("settings.characters.removeConfirm") }}
          </UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>
