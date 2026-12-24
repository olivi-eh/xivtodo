<script setup lang="ts">
import { SITE_NEWS } from "../../shared/data/news";

const { t } = useI18n();
const { newsOpen } = usePanels();
</script>

<template>
  <USlideover
    v-model:open="newsOpen"
    side="right"
    :title="t('news.title')"
    :description="t('news.description')"
  >
    <template #body>
      <ol class="space-y-6">
        <li
          v-for="entry in SITE_NEWS.news"
          :key="entry.id"
          class="border-b border-default pb-5 last:border-b-0 last:pb-0 space-y-1.5"
        >
          <h3 class="font-semibold text-base text-highlighted">
            {{ entry.title }}
          </h3>
          <p class="text-xs text-muted">
            <span class="text-primary font-medium">{{ t("news.postedOn", { date: entry.published }) }}</span>
          </p>
          <p class="text-sm text-toned leading-relaxed">
            <template v-for="(segment, idx) in entry.segments" :key="idx">
              <template v-if="segment.type === 'text'">{{ segment.text }}</template>
              <a
                v-else-if="segment.external"
                :href="segment.to"
                target="_blank"
                rel="noopener noreferrer"
                class="text-primary underline underline-offset-2 hover:opacity-80"
              >
                {{ segment.label }}
              </a>
              <NuxtLink
                v-else
                :to="segment.to"
                class="text-primary underline underline-offset-2 hover:opacity-80"
                @click="newsOpen = false"
              >
                {{ segment.label }}
              </NuxtLink>
            </template>
          </p>
        </li>
      </ol>
    </template>
  </USlideover>
</template>
