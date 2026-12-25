<script setup lang="ts">
import type { ChecklistKind } from "@xivtodo/db";
import { MAX_CHECKLIST_ITEMS_PER_KIND } from "../../shared/schemas/checklist";
import {
  countHiddenChecklistItems,
  formatResetCountdown,
  type MergedChecklistItem,
} from "../../shared/utils/checklist";
import { getNextDailyReset, getNextWeeklyReset } from "../../shared/utils/resets";

const { t } = useI18n();
const { loggedIn, hasCharacter, activeCharacter } = useAccount();
const {
  detail,
  loadCharacterDetail,
  getMergedChecklist,
  toggleChecklistItem,
  toggleChecklistItemHidden,
  addCustomChecklistItem,
  removeChecklistItem,
  reorderChecklistItems,
} = useActiveCharacter();

if (loggedIn.value && hasCharacter.value) {
  await loadCharacterDetail();
}

watch(
  () => [loggedIn.value, activeCharacter.value?.lodestoneId, activeCharacter.value?.lastScrapedAt] as const,
  async () => {
    await loadCharacterDetail();
  },
);

const nowSec = ref(Math.floor(Date.now() / 1000));
let timer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  nowSec.value = Math.floor(Date.now() / 1000);
  timer = setInterval(() => {
    nowSec.value = Math.floor(Date.now() / 1000);
  }, 1000);
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});

const customizing = ref(false);
const customWeekly = ref("");
const customDaily = ref("");
const customAdhoc = ref("");
const addingKind = ref<ChecklistKind | null>(null);

// Drag-and-drop state scoped to the active list kind
const dragSource = ref<{ kind: ChecklistKind; renderKey: string } | null>(null);
const dragHoverKey = ref<string | null>(null);

const interactive = computed(() => Boolean(loggedIn.value && hasCharacter.value && detail.value));

const weeklies = computed(() => getMergedChecklist("weekly", nowSec.value));
const dailies = computed(() => getMergedChecklist("daily", nowSec.value));
const adhocs = computed(() => getMergedChecklist("adhoc", nowSec.value));

const visibleWeeklies = computed(() => weeklies.value.filter((item) => !item.hidden));
const completedWeeklies = computed(() => visibleWeeklies.value.filter((item) => item.completed).length);
const weeklyProgress = computed(() =>
  visibleWeeklies.value.length > 0
    ? Math.round((completedWeeklies.value / visibleWeeklies.value.length) * 100)
    : 0,
);
const allWeekliesDone = computed(
  () => interactive.value && visibleWeeklies.value.length > 0 && completedWeeklies.value === visibleWeeklies.value.length,
);

const visibleDailies = computed(() => dailies.value.filter((item) => !item.hidden));
const completedDailies = computed(() => visibleDailies.value.filter((item) => item.completed).length);
const dailyProgress = computed(() =>
  visibleDailies.value.length > 0
    ? Math.round((completedDailies.value / visibleDailies.value.length) * 100)
    : 0,
);
const allDailiesDone = computed(
  () => interactive.value && visibleDailies.value.length > 0 && completedDailies.value === visibleDailies.value.length,
);

const hiddenCount = computed(() => countHiddenChecklistItems(dailies.value, weeklies.value));

const resetUnits = computed(() => ({
  daysShort: (days: number) => t("shared.daysShort", { days }),
  hoursShort: (hours: number) => t("shared.hoursShort", { hours }),
  minutesShort: (minutes: number) => t("shared.minutesShort", { minutes }),
  secondsShort: (seconds: number) => t("shared.secondsShort", { seconds }),
}));

const weeklyCountdown = computed(() =>
  formatResetCountdown(getNextWeeklyReset(nowSec.value), nowSec.value, true, resetUnits.value),
);

const dailyCountdown = computed(() =>
  formatResetCountdown(getNextDailyReset(nowSec.value), nowSec.value, false, resetUnits.value),
);

function listForKind(kind: ChecklistKind): MergedChecklistItem[] {
  if (kind === "daily") return dailies.value;
  if (kind === "weekly") return weeklies.value;
  return adhocs.value;
}

async function handleAddCustom(kind: ChecklistKind) {
  const inputRef = kind === "daily" ? customDaily : kind === "weekly" ? customWeekly : customAdhoc;
  const label = inputRef.value.trim();
  if (!label || addingKind.value) return;

  addingKind.value = kind;
  try {
    const ok = await addCustomChecklistItem(kind, label);
    if (ok) {
      inputRef.value = "";
    }
  } finally {
    addingKind.value = null;
  }
}

async function handleMoveItem(kind: ChecklistKind, index: number, direction: -1 | 1) {
  const list = [...listForKind(kind)];
  const target = index + direction;
  if (target < 0 || target >= list.length) return;
  const [moved] = list.splice(index, 1);
  if (!moved) return;
  list.splice(target, 0, moved);
  await reorderChecklistItems(kind, list);
}

function handleDragStart(kind: ChecklistKind, item: MergedChecklistItem, event: DragEvent) {
  dragSource.value = { kind, renderKey: item.renderKey };
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.dropEffect = "move";
    event.dataTransfer.setData("text/plain", item.renderKey);
  }
}

function handleDragOver(kind: ChecklistKind, item: MergedChecklistItem) {
  if (dragSource.value?.kind !== kind) return;
  dragHoverKey.value = `${kind}:${item.renderKey}`;
}

function clearDragState() {
  dragSource.value = null;
  dragHoverKey.value = null;
}

async function handleDrop(kind: ChecklistKind, targetItem: MergedChecklistItem) {
  const src = dragSource.value;
  clearDragState();
  if (!src || src.kind !== kind || src.renderKey === targetItem.renderKey) return;

  const list = [...listForKind(kind)];
  const fromIdx = list.findIndex((entry) => entry.renderKey === src.renderKey);
  const toIdx = list.findIndex((entry) => entry.renderKey === targetItem.renderKey);
  if (fromIdx === -1 || toIdx === -1) return;

  const [moved] = list.splice(fromIdx, 1);
  if (!moved) return;
  list.splice(toIdx, 0, moved);
  await reorderChecklistItems(kind, list);
}

useSeoMeta({
  title: () => t("nav.checklist"),
  description: () => t("home.dashboard.card.checklistDesc"),
});
</script>

<template>
  <UContainer class="py-6 sm:py-8 max-w-6xl space-y-6">
    <AppPageHeader
      :title="t('nav.checklist')"
      :description="
        detail?.character.name || activeCharacter?.name
          ? t('pageHeader.forCharacter', { characterName: detail?.character.name || activeCharacter?.name })
          : t('home.dashboard.card.checklistDesc')
      "
      show-character-context
    >
      <template v-if="interactive" #links>
        <UButton
          :color="customizing ? 'primary' : 'neutral'"
          :variant="customizing ? 'solid' : 'outline'"
          size="sm"
          icon="i-fa-solid-pen-to-square"
          :aria-pressed="customizing"
          @click="customizing = !customizing"
        >
          {{ customizing ? t("checklist.doneCustomizing") : t("shared.customize") }}
        </UButton>
      </template>
    </AppPageHeader>

    <div class="space-y-5">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 class="text-xl font-bold tracking-tight text-highlighted">
          {{ t("checklist.thingsToDo") }}
        </h2>
        <span v-if="interactive && hiddenCount > 0" class="text-xs text-muted">
          {{ t("checklist.hiddenTasks", hiddenCount) }}
        </span>
      </div>

      <!-- Weeklies & Dailies (Dailies shown first on small screens, matching v1) -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        <!-- Weeklies -->
        <UCard class="order-2 md:order-1" :ui="{ header: 'px-4 py-3.5', body: 'p-0 sm:p-0' }">
          <template #header>
            <div class="space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <h3 class="text-base font-semibold text-highlighted">
                    {{ t("checklist.weeklies") }}
                  </h3>
                  <UBadge
                    v-if="allWeekliesDone"
                    color="primary"
                    variant="subtle"
                    size="xs"
                    icon="i-fa-solid-sparkles"
                  >
                    {{ t("checklist.allWeekliesDone") }}
                  </UBadge>
                  <span
                    v-else-if="interactive && visibleWeeklies.length > 0"
                    class="text-xs font-mono text-muted tabular-nums"
                  >
                    {{ completedWeeklies }} / {{ visibleWeeklies.length }}
                  </span>
                </div>

                <ClientOnly>
                  <span class="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] text-toned tabular-nums">
                    {{ t("checklist.untilReset", { time: weeklyCountdown }) }}
                  </span>
                </ClientOnly>
              </div>

              <UProgress
                v-if="interactive && visibleWeeklies.length > 0"
                :model-value="weeklyProgress"
                :max="100"
                size="2xs"
                color="primary"
              />

              <form
                v-if="customizing && interactive"
                class="flex gap-2 pt-1"
                @submit.prevent="handleAddCustom('weekly')"
              >
                <UInput
                  v-model="customWeekly"
                  :placeholder="t('checklist.customWeekly')"
                  :maxlength="120"
                  size="sm"
                  class="flex-1"
                />
                <UButton
                  type="submit"
                  size="sm"
                  color="primary"
                  variant="soft"
                  icon="i-fa-solid-plus"
                  :loading="addingKind === 'weekly'"
                  :disabled="!customWeekly.trim() || weeklies.length >= MAX_CHECKLIST_ITEMS_PER_KIND"
                >
                  {{ t("checklist.addCustomWeekly") }}
                </UButton>
              </form>
            </div>
          </template>

          <ul class="divide-y divide-default/60">
            <ChecklistItemRow
              v-for="(item, index) in weeklies"
              :key="item.renderKey"
              :item="item"
              :interactive="interactive"
              :customizing="customizing && interactive"
              :can-move-up="index > 0"
              :can-move-down="index < weeklies.length - 1"
              :drag-hovered="dragHoverKey === `weekly:${item.renderKey}`"
              @toggle="toggleChecklistItem"
              @toggle-hidden="toggleChecklistItemHidden"
              @remove="removeChecklistItem"
              @move="handleMoveItem('weekly', index, $event)"
              @dragstart="handleDragStart('weekly', item, $event)"
              @dragover="handleDragOver('weekly', item)"
              @dragleave="dragHoverKey = null"
              @dragend="clearDragState"
              @drop="handleDrop('weekly', item)"
            />
          </ul>
        </UCard>

        <!-- Dailies -->
        <UCard class="order-1 md:order-2" :ui="{ header: 'px-4 py-3.5', body: 'p-0 sm:p-0' }">
          <template #header>
            <div class="space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <h3 class="text-base font-semibold text-highlighted">
                    {{ t("checklist.dailies") }}
                  </h3>
                  <UBadge
                    v-if="allDailiesDone"
                    color="primary"
                    variant="subtle"
                    size="xs"
                    icon="i-fa-solid-sparkles"
                  >
                    {{ t("checklist.allDailiesDone") }}
                  </UBadge>
                  <span
                    v-else-if="interactive && visibleDailies.length > 0"
                    class="text-xs font-mono text-muted tabular-nums"
                  >
                    {{ completedDailies }} / {{ visibleDailies.length }}
                  </span>
                </div>

                <ClientOnly>
                  <span class="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] text-toned tabular-nums">
                    {{ t("checklist.untilReset", { time: dailyCountdown }) }}
                  </span>
                </ClientOnly>
              </div>

              <UProgress
                v-if="interactive && visibleDailies.length > 0"
                :model-value="dailyProgress"
                :max="100"
                size="2xs"
                color="primary"
              />

              <form
                v-if="customizing && interactive"
                class="flex gap-2 pt-1"
                @submit.prevent="handleAddCustom('daily')"
              >
                <UInput
                  v-model="customDaily"
                  :placeholder="t('checklist.customDaily')"
                  :maxlength="120"
                  size="sm"
                  class="flex-1"
                />
                <UButton
                  type="submit"
                  size="sm"
                  color="primary"
                  variant="soft"
                  icon="i-fa-solid-plus"
                  :loading="addingKind === 'daily'"
                  :disabled="!customDaily.trim() || dailies.length >= MAX_CHECKLIST_ITEMS_PER_KIND"
                >
                  {{ t("checklist.addCustomDaily") }}
                </UButton>
              </form>
            </div>
          </template>

          <ul class="divide-y divide-default/60">
            <ChecklistItemRow
              v-for="(item, index) in dailies"
              :key="item.renderKey"
              :item="item"
              :interactive="interactive"
              :customizing="customizing && interactive"
              :can-move-up="index > 0"
              :can-move-down="index < dailies.length - 1"
              :drag-hovered="dragHoverKey === `daily:${item.renderKey}`"
              @toggle="toggleChecklistItem"
              @toggle-hidden="toggleChecklistItemHidden"
              @remove="removeChecklistItem"
              @move="handleMoveItem('daily', index, $event)"
              @dragstart="handleDragStart('daily', item, $event)"
              @dragover="handleDragOver('daily', item)"
              @dragleave="dragHoverKey = null"
              @dragend="clearDragState"
              @drop="handleDrop('daily', item)"
            />
          </ul>
        </UCard>
      </div>

      <!-- Scratchpad (Adhoc) -->
      <UCard
        v-if="interactive && (customizing || adhocs.length > 0)"
        :ui="{ header: 'px-4 py-3.5', body: 'p-0 sm:p-0' }"
      >
        <template #header>
          <div class="space-y-2">
            <div>
              <h3 class="text-base font-semibold text-highlighted">
                {{ t("checklist.scratchpad") }}
              </h3>
              <p class="text-xs text-muted">{{ t("checklist.scratchpadDesc") }}</p>
            </div>

            <form
              v-if="customizing"
              class="flex gap-2 pt-1"
              @submit.prevent="handleAddCustom('adhoc')"
            >
              <UInput
                v-model="customAdhoc"
                :placeholder="t('checklist.customItem')"
                :maxlength="120"
                size="sm"
                class="flex-1"
              />
              <UButton
                type="submit"
                size="sm"
                color="primary"
                variant="soft"
                icon="i-fa-solid-plus"
                :loading="addingKind === 'adhoc'"
                :disabled="!customAdhoc.trim() || adhocs.length >= MAX_CHECKLIST_ITEMS_PER_KIND"
              >
                {{ t("checklist.addCustomItem") }}
              </UButton>
            </form>
          </div>
        </template>

        <ul v-if="adhocs.length > 0" class="divide-y divide-default/60">
          <ChecklistItemRow
            v-for="(item, index) in adhocs"
            :key="item.renderKey"
            :item="item"
            :interactive="interactive"
            :customizing="customizing"
            :can-move-up="index > 0"
            :can-move-down="index < adhocs.length - 1"
            :drag-hovered="dragHoverKey === `adhoc:${item.renderKey}`"
            @toggle="toggleChecklistItem"
            @toggle-hidden="toggleChecklistItemHidden"
            @remove="removeChecklistItem"
            @move="handleMoveItem('adhoc', index, $event)"
            @dragstart="handleDragStart('adhoc', item, $event)"
            @dragover="handleDragOver('adhoc', item)"
            @dragleave="dragHoverKey = null"
            @dragend="clearDragState"
            @drop="handleDrop('adhoc', item)"
          />
        </ul>
        <div v-else class="px-4 py-5 text-sm text-muted">
          {{ t("checklist.scratchpadHelp") }}
        </div>
      </UCard>
    </div>
  </UContainer>
</template>
