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

const { hasUnreadCountdowns, hasUnreadNews, openCountdowns, openNews } = usePanels();

const mobileMenuOpen = ref(false);

const navItems = computed<NavigationMenuItem[]>(() => {
  const items: NavigationMenuItem[] = [];

  if (loggedIn.value && hasCharacter.value) {
    items.push({
      label: t("nav.profile"),
      icon: "i-lucide-user",
      to: "/profile",
      active: route.path.startsWith("/profile"),
    });
  }

  items.push(
    {
      label: t("nav.encounters"),
      icon: "i-lucide-swords",
      to: "/encounters",
      active: route.path.startsWith("/encounters"),
    },
    {
      label: t("nav.questlines"),
      icon: "i-lucide-scroll-text",
      to: "/questlines",
      active: route.path.startsWith("/questlines"),
    },
    {
      label: t("nav.challenges"),
      icon: "i-lucide-trophy",
      to: "/challenges",
      active: route.path.startsWith("/challenges"),
    },
    {
      label: t("nav.checklist"),
      icon: "i-lucide-list-checks",
      to: "/checklist",
      active: route.path.startsWith("/checklist"),
    },
  );

  return items;
});

const localeMenuItems = computed<DropdownMenuItem[][]>(() => [
  [
    {
      label: t("nav.preferredLanguage"),
      type: "label",
    },
    ...locales.value.map((entry) => ({
      label: entry.name ?? entry.code,
      icon: entry.code === locale.value ? "i-lucide-check" : undefined,
      active: entry.code === locale.value,
      onSelect: () => {
        setLocale(entry.code);
      },
    })),
  ],
  [
    {
      label: t("nav.translateFeedback"),
      icon: "i-lucide-message-square-heart",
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
    icon: "i-lucide-log-out",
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
      icon: "i-lucide-user-plus",
      to: "/settings",
    });
  } else {
    for (const char of characters.value) {
      const isCurrent = activeCharacter.value?.lodestoneId === char.lodestoneId;
      characterItems.push({
        label: char.name ? `${char.name} · ${char.world}` : `#${char.lodestoneId}`,
        avatar: char.avatar ? { src: char.avatar, alt: char.name || `#${char.lodestoneId}` } : undefined,
        icon: !char.avatar ? "i-lucide-user" : undefined,
        trailingIcon: isCurrent ? "i-lucide-check" : undefined,
        active: isCurrent,
        onSelect: () => setActiveCharacter(char.lodestoneId),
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
        icon: "i-lucide-settings",
        to: "/settings",
      },
      {
        label: t("nav.help"),
        icon: "i-lucide-circle-help",
        to: "/help",
      },
    ],
    [
      {
        label: signOutLabel,
        icon: "i-lucide-log-out",
        color: "error",
        onSelect: handleSignOut,
      },
    ],
  ];
});

function toggleColorMode() {
  const nextIsLight = colorMode.value === "dark";
  colorMode.preference = nextIsLight ? "light" : "dark";

  if (loggedIn.value) {
    updateSettings({ themeOption: nextIsLight ? 1 : 0 }).catch(() => {
      // Keep local color mode preference even if background save fails
    });
  }
}
</script>

<template>
  <UHeader
    v-model:open="mobileMenuOpen"
    mode="slideover"
    :toggle="{ color: 'neutral', variant: 'ghost' }"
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
      :items="navItems"
      :aria-label="t('nav.primaryLabel')"
      variant="link"
      highlight
    />

    <template #right>
      <div class="flex items-center gap-1 shrink-0">
        <!-- Countdowns (also available in mobile menu) -->
        <div class="hidden sm:inline-flex">
          <UTooltip :text="t('nav.countdowns')">
            <UChip :show="hasUnreadCountdowns" color="primary" size="xs" inset>
              <UButton
                icon="i-lucide-hourglass"
                color="neutral"
                variant="ghost"
                size="sm"
                :aria-label="t('nav.countdowns')"
                @click="openCountdowns"
              />
            </UChip>
          </UTooltip>
        </div>

        <!-- News & updates (also available in mobile menu) -->
        <div class="hidden sm:inline-flex">
          <UTooltip :text="t('nav.newsUpdates')">
            <UChip :show="hasUnreadNews" color="primary" size="xs" inset>
              <UButton
                icon="i-lucide-newspaper"
                color="neutral"
                variant="ghost"
                size="sm"
                :aria-label="t('nav.newsUpdates')"
                @click="openNews"
              />
            </UChip>
          </UTooltip>
        </div>

        <!-- Language switcher -->
        <UDropdownMenu :items="localeMenuItems">
          <UButton
            icon="i-lucide-languages"
            color="neutral"
            variant="ghost"
            size="sm"
            :aria-label="t('nav.language')"
          >
            <span class="hidden sm:inline text-xs font-medium uppercase">{{ locale }}</span>
          </UButton>
        </UDropdownMenu>

        <!-- Color mode toggle -->
        <ClientOnly>
          <UTooltip :text="t('nav.theme')">
            <UButton
              :icon="colorMode.value === 'dark' ? 'i-lucide-sun' : 'i-lucide-moon'"
              color="neutral"
              variant="ghost"
              size="sm"
              :aria-label="t('nav.theme')"
              @click="toggleColorMode"
            />
          </UTooltip>
          <template #fallback>
            <UButton
              icon="i-lucide-sun"
              color="neutral"
              variant="ghost"
              size="sm"
              disabled
              :aria-label="t('nav.theme')"
            />
          </template>
        </ClientOnly>

        <!-- Account dropdown or Sign-in -->
        <UDropdownMenu v-if="loggedIn" :items="accountMenuItems">
          <UButton color="neutral" variant="soft" size="sm" class="ml-1">
            <template #leading>
              <UAvatar
                v-if="activeCharacter?.avatar"
                :src="activeCharacter.avatar"
                :alt="activeCharacter.name || t('nav.activeCharacter')"
                size="2xs"
              />
              <UIcon v-else name="i-lucide-user-cog" class="size-4" />
            </template>
            <span class="hidden md:inline max-w-36 truncate">
              {{ activeCharacter?.name || account?.user.displayName || t("nav.settingsAndCharacters") }}
            </span>
            <template #trailing>
              <UIcon name="i-lucide-chevron-down" class="size-3.5 text-muted" />
            </template>
          </UButton>
        </UDropdownMenu>

        <UButton
          v-else
          to="/auth/discord"
          external
          icon="i-simple-icons-discord"
          color="primary"
          size="sm"
          class="ml-1"
        >
          <span class="hidden sm:inline">{{ t("nav.signIn") }}</span>
          <span class="sm:hidden">Discord</span>
        </UButton>
      </div>
    </template>

    <template #body>
      <div class="space-y-4">
        <UNavigationMenu
          :items="navItems"
          orientation="vertical"
          class="-mx-2.5"
        />

        <USeparator />

        <div class="flex flex-col gap-2">
          <UButton
            icon="i-lucide-hourglass"
            color="neutral"
            variant="ghost"
            block
            class="justify-start"
            @click="mobileMenuOpen = false; openCountdowns()"
          >
            {{ t("nav.countdowns") }}
          </UButton>
          <UButton
            icon="i-lucide-newspaper"
            color="neutral"
            variant="ghost"
            block
            class="justify-start"
            @click="mobileMenuOpen = false; openNews()"
          >
            {{ t("nav.newsUpdates") }}
          </UButton>
          <UButton
            v-if="loggedIn"
            to="/settings"
            icon="i-lucide-settings"
            color="neutral"
            variant="ghost"
            block
            class="justify-start"
          >
            {{ t("nav.settings") }}
          </UButton>
          <UButton
            to="/help"
            icon="i-lucide-circle-help"
            color="neutral"
            variant="ghost"
            block
            class="justify-start"
          >
            {{ t("nav.help") }}
          </UButton>
        </div>

        <USeparator />

        <div v-if="!loggedIn">
          <UButton
            to="/auth/discord"
            external
            icon="i-simple-icons-discord"
            color="primary"
            block
          >
            {{ t("nav.signIn") }}
          </UButton>
        </div>
        <div v-else class="space-y-2">
          <UButton
            icon="i-lucide-log-out"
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
