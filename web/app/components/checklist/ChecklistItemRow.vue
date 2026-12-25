<script setup lang="ts">
import type { MergedChecklistItem } from "../../../shared/utils/checklist";

interface Props {
  item: MergedChecklistItem;
  interactive: boolean;
  customizing: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  dragHovered: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  toggle: [item: MergedChecklistItem];
  toggleHidden: [item: MergedChecklistItem];
  remove: [item: MergedChecklistItem];
  move: [direction: -1 | 1];
  dragstart: [event: DragEvent];
  dragover: [event: DragEvent];
  dragleave: [];
  dragend: [];
  drop: [event: DragEvent];
}>();

const { t } = useI18n();
const isHovering = ref(false);
</script>

<template>
  <li
    v-if="props.customizing || !props.item.hidden"
    :draggable="props.customizing && props.interactive"
    class="px-4 py-3 sm:py-2.5 text-sm transition-colors"
    :class="[
      props.dragHovered && 'border-t-2 border-t-primary',
      !props.customizing && props.interactive && 'hover:bg-muted/70',
    ]"
    @mouseenter="isHovering = true"
    @mouseleave="isHovering = false"
    @dragstart="emit('dragstart', $event)"
    @dragover.prevent="emit('dragover', $event)"
    @dragenter.prevent
    @dragleave="emit('dragleave')"
    @dragend="emit('dragend')"
    @drop.prevent="emit('drop', $event)"
  >
    <!-- Normal interactive / guest preview row -->
    <component
      :is="!props.customizing && props.interactive ? 'button' : 'div'"
      v-if="!props.customizing"
      :type="!props.customizing && props.interactive ? 'button' : undefined"
      :aria-pressed="!props.customizing && props.interactive ? props.item.completed : undefined"
      class="flex w-full items-center gap-2.5 text-left"
      :class="props.interactive && 'cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-primary rounded-sm'"
      @click="props.interactive && emit('toggle', props.item)"
    >
      <UIcon
        v-if="props.interactive"
        :name="props.item.completed || isHovering ? 'i-fa-light-circle-check' : 'i-fa-light-circle'"
        class="size-4.5 shrink-0 transition-colors"
        :class="props.item.completed ? 'text-success' : isHovering ? 'text-primary' : 'text-muted/70'"
      />
      <UIcon
        v-else
        name="i-fa-light-circle"
        class="size-4 shrink-0 text-muted/40"
      />
      <span
        class="font-medium break-words transition-colors"
        :class="props.item.completed ? 'line-through text-primary/75' : 'text-highlighted'"
      >
        {{ props.item.label }}
      </span>
    </component>

    <!-- Customize row: drag handle, keyboard up/down, hide/show or remove -->
    <div v-else class="flex items-center justify-between gap-2">
      <div
        class="flex items-center gap-2 min-w-0"
        :class="props.item.hidden ? 'text-muted line-through' : 'text-highlighted'"
      >
        <UIcon
          name="i-fa-solid-grip-lines"
          class="size-4 shrink-0 text-muted cursor-grab hidden sm:inline-block"
          :title="t('shared.dragToReorder')"
        />
        <span class="font-medium truncate">{{ props.item.label }}</span>
      </div>

      <div class="flex items-center gap-1 shrink-0">
        <UTooltip :text="t('checklist.moveUp')">
          <UButton
            icon="i-fa-solid-arrow-up"
            color="neutral"
            variant="ghost"
            size="xs"
            :disabled="!props.canMoveUp"
            :aria-label="`${t('checklist.moveUp')}: ${props.item.label}`"
            @click="emit('move', -1)"
          />
        </UTooltip>
        <UTooltip :text="t('checklist.moveDown')">
          <UButton
            icon="i-fa-solid-arrow-down"
            color="neutral"
            variant="ghost"
            size="xs"
            :disabled="!props.canMoveDown"
            :aria-label="`${t('checklist.moveDown')}: ${props.item.label}`"
            @click="emit('move', 1)"
          />
        </UTooltip>

        <UTooltip v-if="props.item.custom" :text="t('shared.remove')">
          <UButton
            icon="i-fa-solid-trash-can"
            color="error"
            variant="ghost"
            size="xs"
            :aria-label="`${t('shared.remove')}: ${props.item.label}`"
            @click="emit('remove', props.item)"
          />
        </UTooltip>
        <UTooltip v-else-if="props.item.hidden" :text="t('shared.show')">
          <UButton
            icon="i-fa-solid-eye-slash"
            color="neutral"
            variant="ghost"
            size="xs"
            :aria-label="`${t('shared.show')}: ${props.item.label}`"
            @click="emit('toggleHidden', props.item)"
          />
        </UTooltip>
        <UTooltip v-else :text="t('shared.hide')">
          <UButton
            icon="i-fa-solid-eye"
            color="primary"
            variant="ghost"
            size="xs"
            :aria-label="`${t('shared.hide')}: ${props.item.label}`"
            @click="emit('toggleHidden', props.item)"
          />
        </UTooltip>
      </div>
    </div>
  </li>
</template>
