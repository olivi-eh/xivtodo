<script setup lang="ts">
import type { DropdownMenuItem, NavigationMenuItem } from "@nuxt/ui";
import { SITE_LINKS } from "../../shared/data/news";

const { t, locale, locales, setLocale } = useI18n();
const route = useRoute();
const colorMode = useColorMode();
const toast = useToast();

const {
  loggedIn,
  account,
  characters,
  hasCharacter,
  activeCharacter,
  setActiveCharacter,
  updateSettings,
  signOut,
} = useAccount();

const { configuredProviders } = useOAuthProviders();

const mobileMenuOpen = ref(false);

function isNavActive(path: string): boolean {
  return route.path === path || route.path.startsWith(`${path}/`);
}

const navItems = computed<NavigationMenuItem[]>(() => {
  const items: NavigationMenuItem[] = [];

  if (loggedIn.value && hasCharacter.value) {
    items.push({
      label: t("nav.profile"),
      icon: "i-fa-solid-user",
      to: "/profile",
      active: isNavActive("/profile"),
    });
  }

  items.push(
    {
      label: t("nav.progression"),
      icon: "i-fa-solid-compass",
      active: isNavActive("/encounters") || isNavActive("/questlines") || isNavActive("/challenges"),
      children: [
        {
          label: t("nav.encounters"),
          description: t("home.dashboard.card.encountersDesc"),
          icon: "i-fa-solid-swords",
          to: "/encounters",
          active: isNavActive("/encounters"),
        },
        {
          label: t("nav.questlines"),
          description: t("home.dashboard.card.questlinesDesc"),
          icon: "i-fa-solid-scroll",
          to: "/questlines",
          active: isNavActive("/questlines"),
        },
        {
          label: t("nav.challenges"),
          description: t("home.dashboard.card.challengesDesc"),
          icon: "i-fa-solid-trophy",
          to: "/challenges",
          active: isNavActive("/challenges"),
        },
      ],
    },
    {
      label: t("nav.collections"),
      icon: "i-fa-solid-sparkles",
      active: isNavActive("/mounts") || isNavActive("/minions"),
      children: [
        {
          label: t("nav.mounts"),
          description: t("home.dashboard.card.mountsDesc"),
          icon: "i-fa-solid-horse-saddle",
          to: "/mounts",
          active: isNavActive("/mounts"),
        },
        {
          label: t("nav.minions"),
          description: t("home.dashboard.card.minionsDesc"),
          icon: "i-fa-solid-cat-space",
          to: "/minions",
          active: isNavActive("/minions"),
        },
      ],
    },
    {
      label: t("nav.checklist"),
      icon: "i-fa-solid-list-check",
      to: "/checklist",
      active: isNavActive("/checklist"),
    },
  );

  return items;
});

// Key UNavigationMenu by its structural route list so Nuxt UI's internal index-keyed v-for
// never reuses an existing link's DOM/icon classes when Profile appears or disappears.
const navStructureKey = computed(() =>
  navItems.value.map((item) => String(item.to ?? item.label ?? "")).join("|"),
);

watch(
  () => route.fullPath,
  () => {
    mobileMenuOpen.value = false;
  },
);

const localeMenuItems = computed<DropdownMenuItem[][]>(() => [
  [
    {
      label: t("nav.preferredLanguage"),
      type: "label",
    },
    ...locales.value.map((entry) => ({
      label: entry.name ?? entry.code,
      type: "checkbox" as const,
      checked: entry.code === locale.value,
      onUpdateChecked: () => {
        setLocale(entry.code);
      },
    })),
  ],
  [
    {
      label: t("nav.translateFeedback"),
      icon: "i-fa-solid-comments",
      to: SITE_LINKS.crowdin,
      target: "_blank",
      external: true,
    },
  ],
]);

async function handleSignOut() {
  await signOut();
  mobileMenuOpen.value = false;
  toast.add({
    title: t("nav.signOut"),
    icon: "i-fa-solid-right-from-bracket",
    color: "neutral",
  });
  if (route.path === "/settings" || route.path === "/profile") {
    await navigateTo("/");
  }
}

const accountMenuItems = computed<DropdownMenuItem[][]>(() => {
  const characterItems: DropdownMenuItem[] = [
    {
      label: t("nav.activeCharacter"),
      type: "label",
    },
  ];

  if (!hasCharacter.value) {
    characterItems.push({
      label: t("nav.noCharacters"),
      icon: "i-fa-solid-user-plus",
      to: "/settings",
    });
  } else {
    for (const char of characters.value) {
      const isCurrent = activeCharacter.value?.lodestoneId === char.lodestoneId;
      const worldLabel = char.world
        ? char.dc
          ? `${char.world} (${char.dc})`
          : char.world
        : undefined;

      characterItems.push({
        label: char.name || `#${char.lodestoneId}`,
        description: worldLabel,
        type: "checkbox",
        checked: isCurrent,
        avatar: char.avatar
          ? { src: char.avatar, alt: char.name || `#${char.lodestoneId}` }
          : undefined,
        icon: !char.avatar ? "i-fa-solid-user" : undefined,
        onUpdateChecked: () => setActiveCharacter(char.lodestoneId),
      });
    }
  }

  const displayName = account.value?.user.displayName;
  const signOutLabel = displayName ? `${t("nav.signOut")} (${displayName})` : t("nav.signOut");

  return [
    characterItems,
    [
      {
        label: t("nav.settings"),
        icon: "i-fa-solid-gear",
        to: "/settings",
      },
      {
        label: t("nav.help"),
        icon: "i-fa-solid-circle-question",
        to: "/help",
      },
    ],
    [
      {
        label: signOutLabel,
        icon: "i-fa-solid-right-from-bracket",
        color: "error",
        onSelect: handleSignOut,
      },
    ],
  ];
});

function toggleColorMode() {
  const nextScheme = colorMode.value === "dark" ? "light" : "dark";
  const systemPrefersDark =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const systemScheme = systemPrefersDark ? "dark" : "light";

  // Follow Modern Web Guidance: toggling back to the OS scheme restores "system"
  const nextPreference = nextScheme === systemScheme ? "system" : nextScheme;
  const nextThemeOption: 0 | 1 | 2 =
    nextPreference === "system" ? 2 : nextPreference === "light" ? 1 : 0;

  colorMode.preference = nextPreference;

  if (loggedIn.value) {
    updateSettings({ themeOption: nextThemeOption }).catch(() => {
      // Keep local color mode preference even if background save fails
    });
  }
}
</script>

<template>
  <UHeader
    v-model:open="mobileMenuOpen"
    mode="slideover"
    :toggle="{ color: 'neutral', variant: 'ghost', size: 'sm' }"
    :ui="{ root: 'bg-default/80 backdrop-blur-md border-b border-default/80' }"
  >
    <template #left>
      <NuxtLink to="/" class="flex items-center gap-2 shrink-0 focus-visible:outline-primary rounded-sm">
        <img
          src="~/assets/img/brand.png"
          :alt="t('app.name')"
          class="hidden dark:block h-6 sm:h-7 w-auto shrink-0"
          width="140"
          height="28"
        >
        <img
          src="~/assets/img/brand-dark.png"
          :alt="t('app.name')"
          class="block dark:hidden h-6 sm:h-7 w-auto shrink-0"
          width="140"
          height="28"
        >
      </NuxtLink>
    </template>

    <UNavigationMenu
      :key="navStructureKey"
      :items="navItems"
      :aria-label="t('nav.primaryLabel')"
      variant="link"
      highlight
    />

    <template #right>
      <div class="flex items-center gap-1 shrink-0">
        <!-- Unified Timers & Updates popover (accessible on both desktop & mobile) -->
        <AppUpdatesPopover />

        <!-- Language switcher (also available in mobile menu on narrow screens) -->
        <div class="hidden sm:inline-flex">
          <UDropdownMenu :items="localeMenuItems" :content="{ align: 'end' }">
            <UButton
              icon="i-fa-solid-language"
              color="neutral"
              variant="ghost"
              size="sm"
              :aria-label="t('nav.language')"
            >
              <span class="text-xs font-medium uppercase">{{ locale }}</span>
            </UButton>
          </UDropdownMenu>
        </div>

        <!-- Color mode toggle (also available in mobile menu on narrow screens) -->
        <div class="hidden sm:inline-flex">
          <ClientOnly>
            <UTooltip :text="t('nav.theme')">
              <UButton
                :icon="colorMode.value === 'dark' ? 'i-fa-solid-sun' : 'i-fa-solid-moon'"
                color="neutral"
                variant="ghost"
                size="sm"
                :aria-label="t('nav.theme')"
                @click="toggleColorMode"
              />
            </UTooltip>
            <template #fallback>
              <UButton
                icon="i-fa-solid-sun"
                color="neutral"
                variant="ghost"
                size="sm"
                disabled
                :aria-label="t('nav.theme')"
              />
            </template>
          </ClientOnly>
        </div>

        <!-- Account / character selector dropdown or Sign-in -->
        <UDropdownMenu v-if="loggedIn" :items="accountMenuItems" :content="{ align: 'end' }">
          <UButton
            color="neutral"
            variant="subtle"
            size="sm"
            class="ml-1 h-8 rounded-full pl-1.5 pr-2.5 gap-1.5"
            :aria-label="activeCharacter?.name || account?.user.displayName || t('nav.settingsAndCharacters')"
          >
            <template #leading>
              <UAvatar
                v-if="activeCharacter?.avatar"
                :src="activeCharacter.avatar"
                :alt="activeCharacter.name || t('nav.activeCharacter')"
                size="2xs"
                class="ring-1 ring-primary/45"
              />
              <span
                v-else
                class="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary"
                aria-hidden="true"
              >
                <UIcon name="i-fa-solid-user" class="size-3" />
              </span>
            </template>
            <span class="hidden md:inline max-w-36 truncate font-medium">
              {{ activeCharacter?.name || account?.user.displayName || t("nav.settingsAndCharacters") }}
            </span>
            <template #trailing>
              <UIcon name="i-fa-solid-chevron-down" class="size-3 text-muted shrink-0" />
            </template>
          </UButton>
        </UDropdownMenu>

        <AppSignInButton
          v-else
          size="sm"
          align="end"
          compact-mobile
          class="ml-1"
        />
      </div>
    </template>

    <template #body>
      <div class="space-y-5">
        <!-- Mobile quick active character switcher when signed in -->
        <div
          v-if="loggedIn && hasCharacter && activeCharacter"
          class="rounded-xl border border-default bg-muted/40 p-3 space-y-2.5"
        >
          <div class="flex items-center gap-3 min-w-0">
            <UAvatar
              v-if="activeCharacter.avatar"
              :src="activeCharacter.avatar"
              :alt="activeCharacter.name || t('nav.activeCharacter')"
              size="md"
              class="ring-2 ring-primary/40"
            />
            <span
              v-else
              class="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary"
              aria-hidden="true"
            >
              <UIcon name="i-fa-solid-user" class="size-4" />
            </span>
            <div class="min-w-0">
              <p class="text-[11px] font-medium uppercase tracking-wide text-primary">
                {{ t("nav.activeCharacter") }}
              </p>
              <p class="text-sm font-semibold text-highlighted truncate">
                {{ activeCharacter.name || `#${activeCharacter.lodestoneId}` }}
              </p>
              <p v-if="activeCharacter.world" class="text-xs text-muted truncate">
                {{ activeCharacter.world }}<template v-if="activeCharacter.dc"> ({{ activeCharacter.dc }})</template>
              </p>
            </div>
          </div>

          <div v-if="characters.length > 1" class="flex flex-wrap gap-1.5 pt-1 border-t border-default/60">
            <UButton
              v-for="char in characters"
              :key="char.lodestoneId"
              :color="char.lodestoneId === activeCharacter.lodestoneId ? 'primary' : 'neutral'"
              :variant="char.lodestoneId === activeCharacter.lodestoneId ? 'soft' : 'ghost'"
              size="xs"
              class="rounded-full"
              @click="setActiveCharacter(char.lodestoneId); mobileMenuOpen = false"
            >
              <template v-if="char.avatar" #leading>
                <UAvatar :src="char.avatar" :alt="char.name || String(char.lodestoneId)" size="3xs" />
              </template>
              {{ char.name || `#${char.lodestoneId}` }}
            </UButton>
          </div>
        </div>

        <UNavigationMenu
          :key="navStructureKey"
          :items="navItems"
          orientation="vertical"
          class="-mx-2.5"
        />

        <USeparator />

        <div class="flex flex-col gap-1">
          <UButton
            v-if="loggedIn"
            to="/settings"
            icon="i-fa-solid-gear"
            color="neutral"
            variant="ghost"
            block
            class="justify-start"
            @click="mobileMenuOpen = false"
          >
            {{ t("nav.settings") }}
          </UButton>
          <UButton
            to="/help"
            icon="i-fa-solid-circle-question"
            color="neutral"
            variant="ghost"
            block
            class="justify-start"
            @click="mobileMenuOpen = false"
          >
            {{ t("nav.help") }}
          </UButton>
        </div>

        <!-- Mobile language & theme quick controls -->
        <div class="grid grid-cols-2 gap-2 pt-1">
          <UDropdownMenu :items="localeMenuItems" :content="{ align: 'start' }">
            <UButton
              icon="i-fa-solid-language"
              color="neutral"
              variant="outline"
              size="sm"
              block
              class="justify-between"
              trailing-icon="i-fa-solid-chevron-down"
            >
              <span class="uppercase">{{ locale }}</span>
            </UButton>
          </UDropdownMenu>

          <ClientOnly>
            <UButton
              :icon="colorMode.value === 'dark' ? 'i-fa-solid-sun' : 'i-fa-solid-moon'"
              color="neutral"
              variant="outline"
              size="sm"
              block
              @click="toggleColorMode"
            >
              {{ colorMode.value === "dark" ? t("settings.preferences.theme.option1") : t("settings.preferences.theme.option0") }}
            </UButton>
          </ClientOnly>
        </div>

        <USeparator />

        <div v-if="!loggedIn" class="space-y-2">
          <UButton
            v-for="provider in configuredProviders"
            :key="provider.id"
            :to="provider.loginPath"
            external
            :icon="provider.icon"
            :color="provider.id === 'discord' ? 'primary' : 'neutral'"
            :variant="provider.id === 'discord' ? 'solid' : 'outline'"
            block
          >
            {{ t("nav.signInWith", { provider: provider.label }) }}
          </UButton>
        </div>
        <div v-else class="space-y-2">
          <UButton
            icon="i-fa-solid-right-from-bracket"
            color="error"
            variant="soft"
            block
            @click="handleSignOut"
          >
            {{ t("nav.signOut") }}
          </UButton>
        </div>
      </div>
    </template>
  </UHeader>
</template>
