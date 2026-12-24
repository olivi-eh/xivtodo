import {
  normalizeLocaleCode,
  type CollectionCatalog,
  type LocaleCode,
} from "../../shared/data/catalog";

type CollectionKind = "mounts" | "minions";

const catalogCache = new Map<string, CollectionCatalog>();

async function importCatalog(locale: LocaleCode, kind: CollectionKind): Promise<CollectionCatalog> {
  if (kind === "mounts") {
    switch (locale) {
      case "fr":
        return (await import("../data/collections/fr/mounts.json")).default;
      case "de":
        return (await import("../data/collections/de/mounts.json")).default;
      case "ja":
        return (await import("../data/collections/ja/mounts.json")).default;
      default:
        return (await import("../data/collections/en/mounts.json")).default;
    }
  }

  switch (locale) {
    case "fr":
      return (await import("../data/collections/fr/minions.json")).default;
    case "de":
      return (await import("../data/collections/de/minions.json")).default;
    case "ja":
      return (await import("../data/collections/ja/minions.json")).default;
    default:
      return (await import("../data/collections/en/minions.json")).default;
  }
}

/**
 * Lazy-loads trimmed mount and minion metadata (name, icon, tradeable) for only the
 * active UI locale on demand, keeping initial page bundles free of collection JSON.
 */
export function useCollectionCatalog() {
  const { locale } = useI18n();

  const mounts = shallowRef<CollectionCatalog | null>(null);
  const minions = shallowRef<CollectionCatalog | null>(null);
  const loadingMounts = ref(false);
  const loadingMinions = ref(false);

  async function ensureLoaded(kind: CollectionKind): Promise<CollectionCatalog | null> {
    const code = normalizeLocaleCode(locale.value);
    const cacheKey = `${code}:${kind}`;
    const cached = catalogCache.get(cacheKey);
    if (cached) {
      if (kind === "mounts") mounts.value = cached;
      else minions.value = cached;
      return cached;
    }

    if (kind === "mounts") loadingMounts.value = true;
    else loadingMinions.value = true;

    try {
      const loaded = await importCatalog(code, kind);
      catalogCache.set(cacheKey, loaded);
      if (kind === "mounts") mounts.value = loaded;
      else minions.value = loaded;
      return loaded;
    } catch {
      return null;
    } finally {
      if (kind === "mounts") loadingMounts.value = false;
      else loadingMinions.value = false;
    }
  }

  // Reload already-active catalogs whenever the user switches UI language
  watch(locale, () => {
    if (mounts.value !== null) {
      void ensureLoaded("mounts");
    }
    if (minions.value !== null) {
      void ensureLoaded("minions");
    }
  });

  return {
    mounts,
    minions,
    loadingMounts,
    loadingMinions,
    ensureLoaded,
  };
}
