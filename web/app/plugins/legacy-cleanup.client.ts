// Clear legacy v1 localStorage auth/store keys once so users cleanly migrate to httpOnly sessions.
const LEGACY_KEYS = ["userData", "discordID", "authorizationCode", "store", "pinia", "oauthState"];
const MIGRATION_FLAG = "xivtodo_v2_cleaned";

export default defineNuxtPlugin(() => {
  try {
    if (window.localStorage.getItem(MIGRATION_FLAG) === "1") {
      return;
    }
    for (const key of LEGACY_KEYS) {
      window.localStorage.removeItem(key);
    }
    window.localStorage.setItem(MIGRATION_FLAG, "1");
  } catch {
    // Ignore storage access errors in restricted/private browsing contexts
  }
});
