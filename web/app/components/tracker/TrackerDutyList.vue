<script setup lang="ts">
import type {
  CollectionCatalog,
  DutyEntry,
  DutyIconType,
} from "../../../shared/data/catalog";
import {
  isDutyBlurred,
  resolveDutyStatus,
  shouldShowPatchBadge,
  type VerifiedDutyStatus,
} from "../../../shared/utils/completions";

interface Props {
  title: string;
  duties: readonly DutyEntry[];
  icon: DutyIconType;
  showTotal?: boolean;
  showCharacterStatus: boolean;
  editable: boolean;
  verifiedMap: Record<number, VerifiedDutyStatus>;
  manualIds: ReadonlySet<number>;
  achievementsSet: ReadonlySet<number>;
  achievementsPublic: boolean;
  spoilersOption?: 0 | 1 | 2;
  patchNumsOption?: 0 | 1 | 2;
  hideCleared?: boolean;
  showMounts?: boolean;
  showMinions?: boolean;
  mountsCatalog?: CollectionCatalog | null;
  minionsCatalog?: CollectionCatalog | null;
  ownedMounts?: ReadonlySet<number>;
  ownedMinions?: ReadonlySet<number>;
}

const props = withDefaults(defineProps<Props>(), {
  showTotal: false,
  spoilersOption: 0,
  patchNumsOption: 0,
  hideCleared: false,
  showMounts: false,
  showMinions: false,
  mountsCatalog: null,
  minionsCatalog: null,
  ownedMounts: () => new Set<number>(),
  ownedMinions: () => new Set<number>(),
});

const emit = defineEmits<{
  toggleManual: [uuid: number];
}>();

const { t } = useI18n();

const evaluatedRows = computed(() =>
  props.duties.map((duty) => {
    const status = props.showCharacterStatus
      ? resolveDutyStatus(props.verifiedMap[duty.uuid], props.manualIds, duty.uuid)
      : undefined;

    const blurred = isDutyBlurred(duty, status, {
      hasCharacter: props.showCharacterStatus,
      achievements: props.achievementsSet,
      achievementsPublic: props.achievementsPublic,
      spoilersOption: props.spoilersOption,
    });

    const showPatchBadge = shouldShowPatchBadge(
      duty,
      status,
      blurred,
      props.patchNumsOption,
    );

    return { duty, status, blurred, showPatchBadge };
  }),
);

const clearedCount = computed(
  () => evaluatedRows.value.filter((row) => row.status === 1 || row.status === 2).length,
);

const clearedPercent = computed(() =>
  props.duties.length > 0 ? Math.round((clearedCount.value / props.duties.length) * 100) : 0,
);

const allCleared = computed(
  () => props.showCharacterStatus && props.duties.length > 0 && clearedCount.value === props.duties.length,
);

const visibleRows = computed(() => {
  if (!props.hideCleared || !props.showCharacterStatus) return evaluatedRows.value;
  return evaluatedRows.value.filter((row) => row.status !== 1 && row.status !== 2);
});
</script>

<template>
  <UCard :ui="{ header: 'px-3.5 py-2.5 bg-muted/35', body: 'p-0 sm:p-0' }">
    <template #header>
      <div class="space-y-2">
        <div class="flex items-center justify-between gap-2">
          <h3 class="flex items-center gap-2 text-sm font-semibold text-highlighted min-w-0">
            <img
              :src="`/icons/duty-${props.icon}.png`"
              alt=""
              width="20"
              height="20"
              loading="lazy"
              class="size-5 shrink-0 object-contain"
            >
            <span class="truncate">{{ props.title }}</span>
          </h3>

          <span
            v-if="allCleared"
            class="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary tabular-nums shrink-0"
          >
            <UIcon name="i-fa-solid-check" class="size-2.5" />
            <span>{{ clearedCount }} / {{ props.duties.length }}</span>
          </span>
          <span
            v-else-if="props.showCharacterStatus"
            class="font-mono text-xs text-muted tabular-nums shrink-0"
          >
            {{ clearedCount }} / {{ props.duties.length }}
          </span>
          <span v-else-if="props.showTotal" class="font-mono text-xs text-muted tabular-nums shrink-0">
            {{ t("shared.countTotal", { count: props.duties.length }) }}
          </span>
        </div>

        <div
          v-if="props.showCharacterStatus && props.duties.length > 0"
          class="h-1 w-full rounded-full bg-accented/70 overflow-hidden"
          aria-hidden="true"
        >
          <div
            class="h-full rounded-full bg-primary transition-[width] duration-300"
            :style="{ width: `${clearedPercent}%` }"
          />
        </div>
      </div>
    </template>

    <ul v-if="visibleRows.length > 0" class="divide-y divide-default/60">
      <TrackerDutyItem
        v-for="row in visibleRows"
        :key="row.duty.uuid"
        :duty="row.duty"
        :status="row.status"
        :blurred="row.blurred"
        :show-patch-badge="row.showPatchBadge"
        :show-character-status="props.showCharacterStatus"
        :editable="props.editable"
        :show-mounts="props.showMounts"
        :show-minions="props.showMinions"
        :mounts-catalog="props.mountsCatalog"
        :minions-catalog="props.minionsCatalog"
        :owned-mounts="props.ownedMounts"
        :owned-minions="props.ownedMinions"
        @toggle-manual="emit('toggleManual', $event)"
      />
    </ul>

    <div v-else class="px-3.5 py-4 text-xs text-muted flex items-center gap-2">
      <UIcon name="i-fa-solid-circle-check" class="size-4 text-primary shrink-0" />
      <span>{{ t("encounters.allCleared") }}</span>
    </div>
  </UCard>
</template>
