<script setup lang="ts">
import {
  getLocalizedName,
  type CollectionCatalog,
  type DutyEntry,
} from "../../../shared/data/catalog";
import type { EffectiveDutyStatus } from "../../../shared/utils/completions";

interface Props {
  duty: DutyEntry;
  status: EffectiveDutyStatus | undefined;
  blurred: boolean;
  showPatchBadge: boolean;
  showCharacterStatus: boolean;
  editable: boolean;
  showMounts: boolean;
  showMinions: boolean;
  mountsCatalog: CollectionCatalog | null;
  minionsCatalog: CollectionCatalog | null;
  ownedMounts: ReadonlySet<number>;
  ownedMinions: ReadonlySet<number>;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  toggleManual: [uuid: number];
}>();

const { t, locale } = useI18n();
const isHovering = ref(false);

const displayName = computed(() => getLocalizedName(props.duty.name, locale.value));

const canToggleManual = computed(
  () => props.editable && (props.status === -1 || props.status === 2),
);

const statusIcon = computed(() => {
  if (props.status === 1) return "i-fa-light-badge-check";
  if (props.status === 2) return "i-fa-light-circle-check";
  if (props.status === -1) {
    return canToggleManual.value && isHovering.value
      ? "i-fa-light-circle-check"
      : "i-fa-light-circle-question";
  }
  return "i-fa-light-circle";
});

const statusColorClass = computed(() => {
  if (!props.showCharacterStatus) return "text-default";
  if (props.status === 1 || props.status === 2) return "text-success";
  if (props.status === -1) return "text-muted";
  return "text-default";
});

const hasVisibleRewards = computed(() => {
  if (props.blurred) return false;
  const hasMounts = Boolean(props.showMounts && props.duty.mounts?.length);
  const hasMinions = Boolean(props.showMinions && props.duty.minions?.length);
  return hasMounts || hasMinions;
});

function handleActivate() {
  if (!canToggleManual.value) return;
  emit("toggleManual", props.duty.uuid);
}
</script>

<template>
  <li
    class="px-3.5 py-2.5 sm:py-2 text-sm transition-colors"
    :class="[
      canToggleManual && 'hover:bg-muted/70',
    ]"
    @mouseenter="isHovering = true"
    @mouseleave="isHovering = false"
  >
    <component
      :is="canToggleManual ? 'button' : 'div'"
      :type="canToggleManual ? 'button' : undefined"
      :aria-pressed="canToggleManual ? props.status === 2 : undefined"
      :title="
        canToggleManual
          ? props.status === 2
            ? t('encounters.unmarkCleared')
            : t('encounters.markCleared')
          : undefined
      "
      class="flex w-full items-center justify-between gap-2 text-left"
      :class="[
        statusColorClass,
        canToggleManual && 'cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded-sm',
      ]"
      @click="handleActivate"
    >
      <span class="flex items-center gap-2 min-w-0">
        <UIcon
          v-if="props.showCharacterStatus"
          :name="statusIcon"
          class="size-4 shrink-0"
          :class="props.status === 0 ? 'text-muted/60' : undefined"
        />

        <span
          class="truncate"
          :class="[
            props.duty.bold && 'font-semibold',
            props.blurred && 'blur-[5px] select-none opacity-80',
          ]"
          :aria-label="props.blurred ? t('encounters.spoilerHidden') : undefined"
        >
          {{ displayName }}
        </span>
      </span>

      <span class="flex items-center gap-1.5 shrink-0">
        <UTooltip v-if="props.duty.isMsq" :text="t('encounters.msqContent')">
          <span
            class="ffxiv-icon ffxiv-msq text-sm text-toned"
            :aria-label="t('encounters.msqContent')"
          />
        </UTooltip>

        <UTooltip
          v-if="props.duty.expansion && props.showPatchBadge"
          :text="t('encounters.unlockedInExp')"
        >
          <span
            class="ffxiv-icon text-sm text-toned"
            :class="`ffxiv-exp-${props.duty.expansion}`"
            :aria-label="t('encounters.unlockedInExp')"
          />
        </UTooltip>
      </span>
    </component>

    <!-- Mount & minion rewards -->
    <div v-if="hasVisibleRewards" class="mt-2 ml-6 space-y-1.5">
      <template v-if="props.showMounts && props.duty.mounts?.length">
        <div
          v-for="mountId in props.duty.mounts"
          :key="`mount-${mountId}`"
          class="flex items-center gap-2 text-xs"
          :class="props.showCharacterStatus && props.ownedMounts.has(mountId) ? 'text-muted' : 'text-toned'"
        >
          <template v-if="props.mountsCatalog?.[String(mountId)]">
            <img
              :src="props.mountsCatalog[String(mountId)]!.icon"
              :alt="props.mountsCatalog[String(mountId)]!.name"
              width="32"
              height="32"
              loading="lazy"
              class="size-8 rounded-md border border-default/60 shrink-0 object-contain"
              :class="props.showCharacterStatus && props.ownedMounts.has(mountId) && 'opacity-50'"
            >
            <span class="truncate">{{ props.mountsCatalog[String(mountId)]!.name }}</span>
            <UTooltip
              v-if="props.showCharacterStatus && props.ownedMounts.has(mountId)"
              :text="t('encounters.obtained')"
            >
              <UIcon name="i-fa-light-check" class="size-3.5 text-success shrink-0" />
            </UTooltip>
            <UTooltip
              v-else-if="props.mountsCatalog[String(mountId)]!.tradeable"
              :text="t('encounters.tradeable')"
            >
              <UIcon name="i-fa-light-comments-dollar" class="size-3.5 text-warning shrink-0" />
            </UTooltip>
          </template>
          <span v-else class="text-muted">Mount #{{ mountId }}</span>
        </div>
      </template>

      <template v-if="props.showMinions && props.duty.minions?.length">
        <div
          v-for="minionId in props.duty.minions"
          :key="`minion-${minionId}`"
          class="flex items-center gap-2 text-xs"
          :class="props.showCharacterStatus && props.ownedMinions.has(minionId) ? 'text-muted' : 'text-toned'"
        >
          <template v-if="props.minionsCatalog?.[String(minionId)]">
            <img
              :src="props.minionsCatalog[String(minionId)]!.icon"
              :alt="props.minionsCatalog[String(minionId)]!.name"
              width="32"
              height="32"
              loading="lazy"
              class="size-8 rounded-md border border-default/60 shrink-0 object-contain"
              :class="props.showCharacterStatus && props.ownedMinions.has(minionId) && 'opacity-50'"
            >
            <span class="truncate">{{ props.minionsCatalog[String(minionId)]!.name }}</span>
            <UTooltip
              v-if="props.showCharacterStatus && props.ownedMinions.has(minionId)"
              :text="t('encounters.obtained')"
            >
              <UIcon name="i-fa-light-check" class="size-3.5 text-success shrink-0" />
            </UTooltip>
            <UTooltip
              v-else-if="props.minionsCatalog[String(minionId)]!.tradeable"
              :text="t('encounters.tradeable')"
            >
              <UIcon name="i-fa-light-comments-dollar" class="size-3.5 text-warning shrink-0" />
            </UTooltip>
          </template>
          <span v-else class="text-muted">Minion #{{ minionId }}</span>
        </div>
      </template>
    </div>
  </li>
</template>
