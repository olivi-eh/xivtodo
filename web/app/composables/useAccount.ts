import type { UserSettings } from "@xivtodo/db";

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

export interface AccountBootstrap {
  user: {
    id: string;
    displayName: string;
    claimCode: string;
    settings: UserSettings;
    createdAt: number;
    updatedAt: number;
  };
  linkedAccounts: Array<{
    provider: "discord" | "google" | "github";
    providerUsername: string;
    createdAt: number;
  }>;
  characters: AccountCharacterSummary[];
  activeScrapeJobs: AccountScrapeJob[];
}

export function useAccount() {
  const { loggedIn, clear: clearSession } = useUserSession();
  const account = useState<AccountBootstrap | null>("account:bootstrap", () => null);
  const loading = useState<boolean>("account:loading", () => false);

  async function refreshAccount(): Promise<AccountBootstrap | null> {
    if (!loggedIn.value) {
      account.value = null;
      return null;
    }
    loading.value = true;
    try {
      const data = await $fetch<AccountBootstrap>("/api/me");
      account.value = data;
      return data;
    } catch {
      account.value = null;
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function signOut(): Promise<void> {
    try {
      await $fetch("/api/auth/logout", { method: "POST" });
    } finally {
      account.value = null;
      await clearSession();
    }
  }

  return {
    loggedIn,
    account,
    loading,
    refreshAccount,
    signOut,
  };
}
