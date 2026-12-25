<script setup lang="ts">
import {
  JOB_ROLE_GROUPS,
  resolveJobSlotState,
  type JobRole,
} from "../../../shared/data/profile-lookups";

interface Props {
  jobLevels: Record<string, number> | null | undefined;
}

const props = defineProps<Props>();
const { t } = useI18n();

const roleColorVar: Record<JobRole, string> = {
  tank: "var(--xt-tank)",
  healer: "var(--xt-healer)",
  dps: "var(--xt-dps)",
  crafter: "var(--xt-crafter)",
  gatherer: "var(--xt-gatherer)",
};

const resolvedGroups = computed(() =>
  JOB_ROLE_GROUPS.map((group) => ({
    role: group.role,
    title: t(group.titleKey),
    color: roleColorVar[group.role],
    rows: group.rows.map((row) =>
      row.map((slot) => {
        const state = resolveJobSlotState(slot, props.jobLevels);
        const label = t(`profile.job.${state.abbr}`);
        return {
          key: `${slot.id}-${state.abbr}`,
          abbr: state.abbr,
          label,
          level: state.level,
          unlocked: state.unlocked,
          isMaxLevel: state.isMaxLevel,
          progressPercent: state.progressPercent,
          maxLevel: slot.maxLevel,
        };
      }),
    ),
  })),
);
</script>

<template>
  <div class="space-y-4">
    <div v-for="group in resolvedGroups" :key="group.role" class="space-y-1.5">
      <h3 class="text-xs font-semibold uppercase tracking-wide text-primary">
        {{ group.title }}
      </h3>

      <div class="space-y-2">
        <div
          v-for="(row, rowIdx) in group.rows"
          :key="rowIdx"
          class="flex flex-wrap gap-2"
        >
          <UTooltip
            v-for="job in row"
            :key="job.key"
            :text="job.unlocked ? `${job.label} · Lv. ${job.level}` : `${job.label} · ${t('profile.jobNotUnlocked')}`"
          >
            <div
              class="flex flex-col items-center w-9 select-none rounded-md py-1 px-0.5 transition-colors hover:bg-elevated/70"
              :aria-label="job.unlocked ? `${job.label} level ${job.level}` : `${job.label} not unlocked`"
            >
              <span
                class="ffxiv-icon text-xl leading-none"
                :class="[`ffxiv-job-${job.abbr}`, !job.unlocked && 'opacity-35']"
                :style="{ color: group.color }"
                aria-hidden="true"
              />

              <span
                class="mt-1 font-mono text-xs tabular-nums leading-none"
                :class="[
                  !job.unlocked
                    ? 'text-muted'
                    : job.isMaxLevel
                      ? 'font-bold text-primary'
                      : 'font-medium text-default',
                ]"
              >
                {{ job.unlocked ? job.level : "-" }}
              </span>

              <div
                v-if="job.unlocked && !job.isMaxLevel"
                class="mt-1 h-0.5 w-6 rounded-full bg-accented overflow-hidden"
                aria-hidden="true"
              >
                <div
                  class="h-full rounded-full bg-primary"
                  :style="{ width: `${job.progressPercent}%` }"
                />
              </div>
              <div
                v-else-if="job.unlocked && job.isMaxLevel"
                class="mt-1 h-0.5 w-5 rounded-full bg-primary/50"
                aria-hidden="true"
              />
              <div v-else class="mt-1 h-0.5 w-6" aria-hidden="true" />
            </div>
          </UTooltip>
        </div>
      </div>
    </div>
  </div>
</template>
