<script setup lang="ts">
import type { DutyEntry, DutyIconType } from "../../../shared/data/catalog";
import {
  computeDutyProgress,
  type VerifiedDutyStatus,
} from "../../../shared/utils/completions";

interface Props {
  title: string;
  duties: readonly DutyEntry[];
  icon: DutyIconType;
  verifiedMap: Record<number, VerifiedDutyStatus>;
  manualIds: ReadonlySet<number>;
}

const props = defineProps<Props>();

const progress = computed(() =>
  computeDutyProgress(props.duties, props.verifiedMap, props.manualIds),
);
</script>

<template>
  <div class="space-y-1.5">
    <div class="flex items-center justify-between gap-2 text-sm">
      <div class="flex items-center gap-2 min-w-0">
        <img
          :src="`/icons/duty-${props.icon}.png`"
          alt=""
          width="18"
          height="18"
          loading="lazy"
          class="size-4.5 shrink-0 object-contain"
        >
        <span class="font-medium text-highlighted truncate">{{ props.title }}</span>
      </div>

      <span
        class="font-mono text-xs tabular-nums shrink-0"
        :class="progress.percent === 100 ? 'font-bold text-primary' : 'text-muted'"
      >
        <template v-if="progress.percent === 100">
          {{ progress.total }}
        </template>
        <template v-else>
          {{ progress.cleared }} / {{ progress.total }}
        </template>
      </span>
    </div>

    <UProgress
      :model-value="progress.percent"
      :max="100"
      size="xs"
      color="primary"
    />
  </div>
</template>
