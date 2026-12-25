import { SITE_NEWS } from "../../shared/data/news";

export type UpdatesTab = "timers" | "news";

export function usePanels() {
  const updatesOpen = useState<boolean>("ui:updates-open", () => false);
  const activeUpdatesTab = useState<UpdatesTab>("ui:updates-tab", () => "timers");

  const { loggedIn, account, updateSettings } = useAccount();

  const hasUnreadCountdowns = computed<boolean>(() => {
    if (!loggedIn.value || !account.value) return false;
    return account.value.user.settings.latestCountdownSeen < SITE_NEWS.latestCountdownID;
  });

  const hasUnreadNews = computed<boolean>(() => {
    if (!loggedIn.value || !account.value) return false;
    return account.value.user.settings.latestNewsSeen < SITE_NEWS.latestID;
  });

  const hasAnyUnread = computed<boolean>(
    () => hasUnreadCountdowns.value || hasUnreadNews.value,
  );

  function markTabSeen(tab: UpdatesTab): void {
    if (tab === "timers" && hasUnreadCountdowns.value) {
      updateSettings({ latestCountdownSeen: SITE_NEWS.latestCountdownID }).catch(() => {
        // Non-critical background preference update
      });
    } else if (tab === "news" && hasUnreadNews.value) {
      updateSettings({ latestNewsSeen: SITE_NEWS.latestID }).catch(() => {
        // Non-critical background preference update
      });
    }
  }

  function selectUpdatesTab(tab: UpdatesTab): void {
    activeUpdatesTab.value = tab;
    if (updatesOpen.value) {
      markTabSeen(tab);
    }
  }

  function openUpdates(tab?: UpdatesTab): void {
    if (tab) {
      activeUpdatesTab.value = tab;
    } else if (hasUnreadNews.value && !hasUnreadCountdowns.value) {
      activeUpdatesTab.value = "news";
    }
    updatesOpen.value = true;
    markTabSeen(activeUpdatesTab.value);
  }

  function openCountdowns(): void {
    openUpdates("timers");
  }

  function openNews(): void {
    openUpdates("news");
  }

  return {
    updatesOpen,
    activeUpdatesTab,
    hasUnreadCountdowns,
    hasUnreadNews,
    hasAnyUnread,
    markTabSeen,
    selectUpdatesTab,
    openUpdates,
    openCountdowns,
    openNews,
  };
}
