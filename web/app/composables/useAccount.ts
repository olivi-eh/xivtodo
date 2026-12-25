import type { UserSettings } from "@xivtodo/db";
import type { PatchSettingsInput } from "../../shared/schemas/settings";

export interface AccountCharacterSummary {
  lodestoneId: number;
  name: string;
  world: string;
  dc: string;
  avatar: string;
  profilePublic: boolean;
  achievementsPrivate: boolean;
  isPublic: boolean;
  isVerifiedOwner: boolean;
  lastScrapedAt: number | null;
  isInvalid: boolean;
  position: number;
  stale: boolean;
}

export interface AccountScrapeJob {
  id: string;
  lodestoneId: number;
  mode: "full" | "basic";
  status: "queued" | "running" | "done" | "failed";
  errorCode: string | null;
  errorMessage: string | null;
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
}

export interface LinkedOAuthAccount {
  provider: "discord" | "google" | "github";
  providerUsername: string;
  createdAt: number;
}

export interface AccountBootstrap {
  user: {
    id: string;
    displayName: string;
    claimCode: string;
    settings: UserSettings;
    createdAt: number;
    updatedAt: number;
  };
  linkedAccounts: LinkedOAuthAccount[];
  characters: AccountCharacterSummary[];
  activeScrapeJobs: AccountScrapeJob[];
}

export function useAccount() {
  const { loggedIn, clear: clearSession } = useUserSession();
  const colorMode = useColorMode();
  const requestFetch = useRequestFetch();

  const account = useState<AccountBootstrap | null>("account:bootstrap", () => null);
  const loading = useState<boolean>("account:loading", () => false);
  const initialized = useState<boolean>("account:initialized", () => false);

  const activeCharacterCookie = useCookie<number | null>("xivtodo_active_char", {
    default: () => null,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });

  // Single shared state across all components & composables; synced to cookie for SSR persistence
  const activeCharacterId = useState<number | null>(
    "account:active-character-id",
    () => activeCharacterCookie.value ?? null,
  );

  const characters = computed<AccountCharacterSummary[]>(() => account.value?.characters ?? []);
  const hasCharacter = computed<boolean>(() => characters.value.length > 0);

  const activeCharacter = computed<AccountCharacterSummary | null>(() => {
    const list = characters.value;
    if (list.length === 0) return null;
    if (activeCharacterId.value !== null) {
      const match = list.find((c) => c.lodestoneId === activeCharacterId.value);
      if (match) return match;
    }
    return list[0] ?? null;
  });

  function setActiveCharacter(lodestoneId: number | null): void {
    activeCharacterId.value = lodestoneId;
    activeCharacterCookie.value = lodestoneId;
  }

  function syncThemeFromSettings(settings: UserSettings | undefined): void {
    if (!settings) return;
    const desired =
      settings.themeOption === 2
        ? "system"
        : settings.themeOption === 1
          ? "light"
          : "dark";
    if (colorMode.preference !== desired) {
      colorMode.preference = desired;
    }
  }

  async function refreshAccount(): Promise<AccountBootstrap | null> {
    if (!loggedIn.value) {
      account.value = null;
      initialized.value = true;
      return null;
    }

    loading.value = true;
    try {
      const data = await requestFetch<AccountBootstrap>("/api/me");
      account.value = data;
      initialized.value = true;

      if (
        data.characters.length > 0 &&
        !data.characters.some((c) => c.lodestoneId === activeCharacterId.value)
      ) {
        const firstId = data.characters[0]!.lodestoneId;
        activeCharacterId.value = firstId;
        activeCharacterCookie.value = firstId;
      } else if (data.characters.length === 0) {
        activeCharacterId.value = null;
        activeCharacterCookie.value = null;
      }

      syncThemeFromSettings(data.user.settings);
      return data;
    } catch {
      account.value = null;
      initialized.value = true;
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function ensureAccountLoaded(): Promise<AccountBootstrap | null> {
    if (!loggedIn.value) {
      account.value = null;
      initialized.value = true;
      return null;
    }
    if (initialized.value && account.value) {
      return account.value;
    }
    return refreshAccount();
  }

  async function updateSettings(patch: PatchSettingsInput): Promise<UserSettings | null> {
    if (!loggedIn.value) return null;
    const { settings } = await $fetch<{ settings: UserSettings }>("/api/settings", {
      method: "PATCH",
      body: patch,
    });
    if (account.value) {
      account.value = {
        ...account.value,
        user: {
          ...account.value.user,
          settings,
        },
      };
    }
    if (patch.themeOption !== undefined) {
      syncThemeFromSettings(settings);
    }
    return settings;
  }

  async function updateDisplayName(displayName: string): Promise<string | null> {
    if (!loggedIn.value) return null;
    const res = await $fetch<{ displayName: string }>("/api/me", {
      method: "PATCH",
      body: { displayName },
    });
    if (account.value) {
      account.value = {
        ...account.value,
        user: {
          ...account.value.user,
          displayName: res.displayName,
        },
      };
    }
    return res.displayName;
  }

  async function signOut(): Promise<void> {
    try {
      await $fetch("/api/auth/logout", { method: "POST" });
    } finally {
      account.value = null;
      initialized.value = false;
      activeCharacterId.value = null;
      activeCharacterCookie.value = null;
      await clearSession();
    }
  }

  async function signOutEverywhere(): Promise<void> {
    try {
      await $fetch("/api/auth/logout-all", { method: "POST" });
    } finally {
      account.value = null;
      initialized.value = false;
      activeCharacterId.value = null;
      activeCharacterCookie.value = null;
      await clearSession();
    }
  }

  return {
    loggedIn,
    account,
    loading,
    initialized,
    characters,
    hasCharacter,
    activeCharacter,
    setActiveCharacter,
    refreshAccount,
    ensureAccountLoaded,
    updateSettings,
    updateDisplayName,
    signOut,
    signOutEverywhere,
  };
}
