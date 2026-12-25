export type OAuthProviderId = "discord" | "google" | "github";

export interface OAuthProviderMeta {
  id: OAuthProviderId;
  label: string;
  icon: string;
  loginPath: string;
  linkPath: string;
  available: boolean;
  comingSoon: boolean;
}

const PROVIDER_DEFS: ReadonlyArray<Omit<OAuthProviderMeta, "available">> = [
  {
    id: "discord",
    label: "Discord",
    icon: "i-fa-brands-discord",
    loginPath: "/auth/discord",
    linkPath: "/auth/link/discord",
    comingSoon: false,
  },
  {
    id: "github",
    label: "GitHub",
    icon: "i-fa-brands-github",
    loginPath: "/auth/github",
    linkPath: "/auth/link/github",
    comingSoon: false,
  },
  {
    id: "google",
    label: "Google",
    icon: "i-fa-brands-google",
    loginPath: "/auth/google",
    linkPath: "/auth/link/google",
    comingSoon: true,
  },
];

export function useOAuthProviders() {
  const requestFetch = useRequestFetch();
  const { data } = useAsyncData(
    "oauth-providers",
    () => requestFetch<{ providers: Record<OAuthProviderId, boolean> }>("/api/auth/providers"),
    {
      default: () => ({
        providers: {
          discord: true,
          google: false,
          github: false,
        },
      }),
    },
  );

  const providers = computed<OAuthProviderMeta[]>(() => {
    const flags = data.value?.providers ?? { discord: true, google: false, github: false };
    return PROVIDER_DEFS.map((def) => ({
      ...def,
      available: !def.comingSoon && Boolean(flags[def.id]),
    }));
  });

  const configuredProviders = computed<OAuthProviderMeta[]>(() =>
    providers.value.filter((p) => p.available),
  );

  return {
    providers,
    configuredProviders,
  };
}
