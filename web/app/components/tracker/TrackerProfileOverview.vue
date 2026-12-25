<script setup lang="ts">
import type { ExploratoryLevels } from "@xivtodo/db";
import { CHALLENGE_CATEGORIES, CHALLENGE_SECTIONS } from "../../../shared/data/challenges";
import { ENCOUNTER_CATEGORIES, ENCOUNTER_EXPANSIONS } from "../../../shared/data/encounters";
import {
  EXPLORATORY_MISSIONS,
  GRAND_COMPANIES,
  GUARDIANS,
  RACES,
  TOWNS,
  TRIBES,
  getGrandCompanyIconPath,
  getGuardianIconPath,
  getTownIconPath,
  resolveExploratoryMissionState,
  resolveGenderedName,
  resolveSimpleLookupName,
} from "../../../shared/data/profile-lookups";
import { QUESTLINE_CATEGORIES, QUESTLINE_SECTIONS } from "../../../shared/data/questlines";
import type { VerifiedDutyStatus } from "../../../shared/utils/completions";
import { formatLocalizedDate } from "../../../shared/utils/time";

export interface ProfileOverviewCharacter {
  lodestoneId: number;
  name: string;
  world: string;
  dc: string;
  avatar: string;
  portrait: string;
  bio?: string;
  nameday: string;
  gender: number;
  raceId: number | null;
  tribeId: number | null;
  guardianId: number | null;
  townId: number | null;
  freeCompanyName: string | null;
  grandCompanyId: number | null;
  grandCompanyRankId: number | null;
  jobLevels: Record<string, number>;
  exploratoryLevels?: ExploratoryLevels;
  profilePublic: boolean;
  achievementsPrivate: boolean;
  totalAchievements: number;
  totalAchievementPoints: number;
  playingSince: number | null;
}

interface Props {
  character: ProfileOverviewCharacter;
  mountsCount: number;
  minionsCount: number;
  verifiedMap: Record<number, VerifiedDutyStatus>;
  manualIds: ReadonlySet<number>;
  showBio?: boolean;
  linkCollections?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showBio: false,
  linkCollections: false,
});

const { t, locale } = useI18n();

const raceName = computed(() =>
  resolveGenderedName(RACES, props.character.raceId, props.character.gender, locale.value),
);
const tribeName = computed(() =>
  resolveGenderedName(TRIBES, props.character.tribeId, props.character.gender, locale.value),
);
const guardianName = computed(() =>
  resolveSimpleLookupName(GUARDIANS, props.character.guardianId, locale.value),
);
const guardianIcon = computed(() => getGuardianIconPath(props.character.guardianId));
const townName = computed(() =>
  resolveSimpleLookupName(TOWNS, props.character.townId, locale.value),
);
const townIcon = computed(() => getTownIconPath(props.character.townId));
const grandCompanyName = computed(() =>
  resolveSimpleLookupName(GRAND_COMPANIES, props.character.grandCompanyId, locale.value),
);
const grandCompanyIcon = computed(() =>
  getGrandCompanyIconPath(props.character.grandCompanyId, props.character.grandCompanyRankId),
);

const playingSinceFormatted = computed(() => {
  if (!props.character.playingSince) return null;
  return formatLocalizedDate(props.character.playingSince, locale.value);
});

const hasBio = computed(
  () => props.showBio && Boolean(props.character.bio && props.character.bio.trim() !== "" && props.character.bio.trim() !== "-"),
);

const exploratoryMissionRows = computed(() =>
  EXPLORATORY_MISSIONS.map((mission) => {
    const state = resolveExploratoryMissionState(mission, props.character.exploratoryLevels);
    return {
      key: mission.key,
      label: t(mission.labelKey),
      maxLevel: mission.maxLevel,
      ...state,
    };
  }),
);
</script>

<template>
  <div class="space-y-10">
    <!-- Top character summary: Portrait, Info, and Job Levels -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Portrait & bio -->
      <div class="lg:col-span-4 space-y-4">
        <UCard :ui="{ body: 'p-3 sm:p-3' }">
          <img
            v-if="props.character.portrait"
            :src="props.character.portrait"
            :alt="t('shared.portraitAlt', { name: props.character.name })"
            class="w-full rounded-lg object-cover aspect-[640/873] bg-elevated"
          >
          <div
            v-else
            class="w-full rounded-lg aspect-[640/873] bg-elevated flex items-center justify-center"
          >
            <UIcon name="i-fa-solid-user" class="size-16 text-muted" />
          </div>

          <blockquote
            v-if="hasBio"
            class="mt-3 rounded-lg bg-elevated/60 px-3 py-2 text-xs text-toned italic break-words"
          >
            “{{ props.character.bio }}”
          </blockquote>
        </UCard>

        <!-- Quick collection stats -->
        <div class="grid grid-cols-3 gap-2.5 text-center">
          <div class="rounded-xl border border-default bg-elevated/70 p-2.5">
            <div class="flex items-center justify-center gap-1 text-[11px] text-muted">
              <UIcon name="i-fa-solid-trophy" class="size-3 text-primary/80" />
              <span>{{ t("character.achievements") }}</span>
            </div>
            <div class="mt-0.5 font-mono text-base font-semibold text-highlighted tabular-nums">
              {{ props.character.achievementsPrivate ? "—" : props.character.totalAchievements.toLocaleString(locale) }}
            </div>
          </div>
          <component
            :is="props.linkCollections ? resolveComponent('NuxtLink') : 'div'"
            :to="props.linkCollections ? '/mounts' : undefined"
            class="rounded-xl border border-default bg-elevated/70 p-2.5 transition-colors"
            :class="props.linkCollections && 'hover:border-primary/50 hover:bg-elevated focus-visible:outline-2 focus-visible:outline-primary'"
          >
            <div class="flex items-center justify-center gap-1 text-[11px] text-muted">
              <UIcon name="i-fa-solid-horse-saddle" class="size-3 text-primary/80" />
              <span>{{ t("character.mounts") }}</span>
            </div>
            <div class="mt-0.5 font-mono text-base font-semibold text-highlighted tabular-nums">
              {{ props.mountsCount.toLocaleString(locale) }}
            </div>
          </component>
          <component
            :is="props.linkCollections ? resolveComponent('NuxtLink') : 'div'"
            :to="props.linkCollections ? '/minions' : undefined"
            class="rounded-xl border border-default bg-elevated/70 p-2.5 transition-colors"
            :class="props.linkCollections && 'hover:border-primary/50 hover:bg-elevated focus-visible:outline-2 focus-visible:outline-primary'"
          >
            <div class="flex items-center justify-center gap-1 text-[11px] text-muted">
              <UIcon name="i-fa-solid-cat-space" class="size-3 text-primary/80" />
              <span>{{ t("character.minions") }}</span>
            </div>
            <div class="mt-0.5 font-mono text-base font-semibold text-highlighted tabular-nums">
              {{ props.minionsCount.toLocaleString(locale) }}
            </div>
          </component>
        </div>
      </div>

      <!-- Character info -->
      <UCard class="lg:col-span-4">
        <template #header>
          <h2 class="text-base font-semibold text-highlighted">
            {{ t("profile.characterInfo") }}
          </h2>
        </template>

        <dl class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-x-4 gap-y-3.5 text-sm">
          <div>
            <dt class="text-xs font-semibold uppercase tracking-wide text-primary">
              {{ t("profile.world") }}
            </dt>
            <dd class="mt-0.5 text-highlighted">
              {{ props.character.world }}
              <span v-if="props.character.dc" class="text-muted">({{ props.character.dc }})</span>
            </dd>
          </div>

          <div v-if="raceName || tribeName">
            <dt class="text-xs font-semibold uppercase tracking-wide text-primary">
              {{ t("profile.raceClan") }}
            </dt>
            <dd class="mt-0.5 text-highlighted flex items-center gap-1.5">
              <span>{{ [raceName, tribeName].filter(Boolean).join(" / ") }}</span>
              <span
                v-if="props.character.gender === 1"
                class="text-muted"
                aria-label="Male"
              >♂</span>
              <span
                v-else-if="props.character.gender === 2"
                class="text-muted"
                aria-label="Female"
              >♀</span>
            </dd>
          </div>

          <div v-if="props.character.nameday">
            <dt class="text-xs font-semibold uppercase tracking-wide text-primary">
              {{ t("profile.nameday") }}
            </dt>
            <dd class="mt-0.5 text-highlighted">{{ props.character.nameday }}</dd>
          </div>

          <div v-if="guardianName">
            <dt class="text-xs font-semibold uppercase tracking-wide text-primary">
              {{ t("profile.guardian") }}
            </dt>
            <dd class="mt-0.5 text-highlighted flex items-center gap-2">
              <img
                v-if="guardianIcon"
                :src="guardianIcon"
                alt=""
                width="20"
                height="20"
                loading="lazy"
                class="size-5 shrink-0 object-contain"
              >
              <span>{{ guardianName }}</span>
            </dd>
          </div>

          <div v-if="props.character.freeCompanyName">
            <dt class="text-xs font-semibold uppercase tracking-wide text-primary">
              {{ t("profile.freeCompany") }}
            </dt>
            <dd class="mt-0.5 text-highlighted">{{ props.character.freeCompanyName }}</dd>
          </div>

          <div v-if="townName">
            <dt class="text-xs font-semibold uppercase tracking-wide text-primary">
              {{ t("profile.cityState") }}
            </dt>
            <dd class="mt-0.5 text-highlighted flex items-center gap-2">
              <img
                v-if="townIcon"
                :src="townIcon"
                alt=""
                width="20"
                height="20"
                loading="lazy"
                class="size-5 shrink-0 object-contain"
              >
              <span>{{ townName }}</span>
            </dd>
          </div>

          <div v-if="grandCompanyName">
            <dt class="text-xs font-semibold uppercase tracking-wide text-primary">
              {{ t("profile.grandCompany") }}
            </dt>
            <dd class="mt-0.5 text-highlighted flex items-center gap-2">
              <img
                v-if="grandCompanyIcon"
                :src="grandCompanyIcon"
                alt=""
                width="20"
                height="20"
                loading="lazy"
                class="size-5 shrink-0 object-contain"
              >
              <span>{{ grandCompanyName }}</span>
            </dd>
          </div>

          <div v-if="playingSinceFormatted">
            <dt class="text-xs font-semibold uppercase tracking-wide text-primary">
              {{ t("profile.playingSince") }}
            </dt>
            <dd class="mt-0.5 text-highlighted">{{ playingSinceFormatted }}</dd>
          </div>

          <div class="sm:col-span-2 lg:col-span-1 pt-2 border-t border-default/60">
            <dt class="text-xs font-semibold uppercase tracking-wide text-primary">
              {{ t("profile.exploratoryMissions") }}
            </dt>
            <dd class="mt-2 space-y-2">
              <div
                v-for="mission in exploratoryMissionRows"
                :key="mission.key"
                class="space-y-1"
              >
                <div class="flex items-baseline justify-between gap-2 text-sm">
                  <span class="text-toned">{{ mission.label }}</span>
                  <span
                    class="font-mono tabular-nums"
                    :class="[
                      !mission.unlocked
                        ? 'text-muted'
                        : mission.isMaxLevel
                          ? 'font-bold text-primary'
                          : 'font-medium text-highlighted',
                    ]"
                  >
                    <template v-if="mission.unlocked">
                      {{ mission.level }}<span class="text-xs text-muted"> / {{ mission.maxLevel }}</span>
                    </template>
                    <template v-else>—</template>
                  </span>
                </div>
                <div
                  v-if="mission.unlocked"
                  class="h-1 w-full rounded-full bg-accented overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    class="h-full rounded-full transition-all"
                    :class="mission.isMaxLevel ? 'bg-primary' : 'bg-primary/70'"
                    :style="{ width: `${mission.progressPercent}%` }"
                  />
                </div>
              </div>
            </dd>
          </div>
        </dl>
      </UCard>

      <!-- Job levels -->
      <UCard class="lg:col-span-4">
        <template #header>
          <h2 class="text-base font-semibold text-highlighted">
            {{ t("profile.jobLevels") }}
          </h2>
        </template>

        <TrackerJobGrid :job-levels="props.character.jobLevels" />
      </UCard>
    </div>

    <!-- Encounters progress summaries -->
    <section class="space-y-4">
      <div class="flex flex-wrap items-baseline justify-between gap-2 border-b border-default pb-2">
        <h2 class="text-xl font-bold tracking-tight text-highlighted">
          {{ t("nav.encounters") }}
        </h2>
        <span class="text-sm text-muted">
          {{ t("pageHeader.clearedByCharacter", { characterName: props.character.name }) }}
        </span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <UCard v-for="exp in ENCOUNTER_EXPANSIONS" :key="exp.id" variant="outline">
          <template #header>
            <h3 class="text-sm font-semibold text-highlighted">{{ t(exp.titleKey) }}</h3>
          </template>
          <div class="space-y-3.5">
            <TrackerDutyProgress
              v-for="group in exp.profileGroups"
              :key="group.key"
              :title="t(group.titleKey)"
              :duties="ENCOUNTER_CATEGORIES[group.key]"
              :icon="group.icon"
              :verified-map="props.verifiedMap"
              :manual-ids="props.manualIds"
            />
          </div>
        </UCard>
      </div>
    </section>

    <!-- Questlines progress summaries -->
    <section class="space-y-4">
      <div class="flex flex-wrap items-baseline justify-between gap-2 border-b border-default pb-2">
        <h2 class="text-xl font-bold tracking-tight text-highlighted">
          {{ t("nav.questlines") }}
        </h2>
        <span class="text-sm text-muted">
          {{ t("pageHeader.clearedByCharacter", { characterName: props.character.name }) }}
        </span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UCard v-for="section in QUESTLINE_SECTIONS" :key="section.id" variant="outline">
          <template #header>
            <h3 class="text-sm font-semibold text-highlighted">{{ t(section.titleKey) }}</h3>
          </template>
          <div class="space-y-3.5">
            <TrackerDutyProgress
              v-for="group in section.profileGroups"
              :key="group.key"
              :title="t(group.titleKey)"
              :duties="QUESTLINE_CATEGORIES[group.key]"
              :icon="group.icon"
              :verified-map="props.verifiedMap"
              :manual-ids="props.manualIds"
            />
          </div>
        </UCard>
      </div>
    </section>

    <!-- Challenges progress summaries -->
    <section class="space-y-4">
      <div class="flex flex-wrap items-baseline justify-between gap-2 border-b border-default pb-2">
        <h2 class="text-xl font-bold tracking-tight text-highlighted">
          {{ t("nav.challenges") }}
        </h2>
        <span class="text-sm text-muted">
          {{ t("pageHeader.clearedByCharacter", { characterName: props.character.name }) }}
        </span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <UCard v-for="section in CHALLENGE_SECTIONS" :key="section.id" variant="outline">
          <template #header>
            <h3 class="text-sm font-semibold text-highlighted">{{ t(section.titleKey) }}</h3>
          </template>
          <div class="space-y-3.5">
            <TrackerDutyProgress
              v-for="group in section.profileGroups"
              :key="group.key"
              :title="t(group.titleKey)"
              :duties="CHALLENGE_CATEGORIES[group.key]"
              :icon="group.icon"
              :verified-map="props.verifiedMap"
              :manual-ids="props.manualIds"
            />
          </div>
        </UCard>
      </div>
    </section>
  </div>
</template>
