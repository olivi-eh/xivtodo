import { SITE_NEWS } from "../../shared/data/news";

export function usePanels() {
  const countdownsOpen = useState<boolean>("ui:countdowns-open", () => false);
  const newsOpen = useState<boolean>("ui:news-open", () => false);

  const { loggedIn, account, updateSettings } = useAccount();

  const hasUnreadCountdowns = computed<boolean>(() => {
    if (!loggedIn.value || !account.value) return false;
    return account.value.user.settings.latestCountdownSeen < SITE_NEWS.latestCountdownID;
  });

  const hasUnreadNews = computed<boolean>(() => {
    if (!loggedIn.value || !account.value) return false;
    return account.value.user.settings.latestNewsSeen < SITE_NEWS.latestID;
  });

  function openCountdowns(): void {
    countdownsOpen.value = true;
    if (hasUnreadCountdowns.value) {
      updateSettings({ latestCountdownSeen: SITE_NEWS.latestCountdownID }).catch(() => {
        // Non-critical background preference update
      });
    }
  }

  function openNews(): void {
    newsOpen.value = true;
    if (hasUnreadNews.value) {
      updateSettings({ latestNewsSeen: SITE_NEWS.latestID }).catch(() => {
        // Non-critical background preference update
      });
    }
  }

  return {
    countdownsOpen,
    newsOpen,
    hasUnreadCountdowns,
    hasUnreadNews,
    openCountdowns,
    openNews,
  };
}
