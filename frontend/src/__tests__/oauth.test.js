import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { discordAuthURL, consumeState } from "@/utilities/oauth";
import { useAppStore } from "@/store/app";

const createMemoryStorage = () => {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    clear: () => data.clear(),
  };
};

vi.mock("@/utilities/backend", () => ({
  authenticate: vi.fn(),
}));

const capturedRoutes = [];
vi.mock("vue-router", () => ({
  createWebHistory: vi.fn(),
  createRouter: vi.fn(({ routes }) => {
    capturedRoutes.push(...routes);
    return { beforeEach: vi.fn() };
  }),
}));

describe("oauth state utilities", () => {
  let storage;

  beforeEach(() => {
    storage = createMemoryStorage();
    vi.stubGlobal("localStorage", storage);
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("discordAuthURL builds a Discord authorize URL with a 64-hex state and 10-minute expiry", () => {
    const rawURL = discordAuthURL();
    const url = new URL(rawURL);

    expect(url.origin + url.pathname).toBe("https://discord.com/api/oauth2/authorize");
    expect(url.searchParams.get("response_type")).toBe("code");
    expect(url.searchParams.get("scope")).toBe("identify");
    expect(url.searchParams.get("prompt")).toBe("consent");
    expect(url.searchParams.get("client_id")).toBe(import.meta.env.VITE_DISCORD_CLIENT_ID);
    expect(url.searchParams.get("redirect_uri")).toBe(import.meta.env.VITE_DISCORD_REDIRECT_URI);

    const state = url.searchParams.get("state");
    expect(state).toMatch(/^[0-9a-f]{64}$/);

    const stored = JSON.parse(storage.getItem("oauthState"));
    expect(stored).toEqual({
      value: state,
      expires: Date.now() + 10 * 60 * 1000,
    });
  });

  it("consumeState accepts a matching unexpired state once and rejects replays", () => {
    const state = new URL(discordAuthURL()).searchParams.get("state");

    expect(consumeState(state)).toBe(true);
    expect(storage.getItem("oauthState")).toBeNull();
    expect(consumeState(state)).toBe(false);
  });

  it("consumeState rejects expired states and clears storage", () => {
    const state = new URL(discordAuthURL()).searchParams.get("state");

    vi.advanceTimersByTime(10 * 60 * 1000);
    expect(consumeState(state)).toBe(false);
    expect(storage.getItem("oauthState")).toBeNull();
  });

  it("consumeState rejects missing, empty, mismatched, array, and corrupted states", () => {
    for (const badState of [undefined, null, "", "wrong", ["a", "b"]]) {
      discordAuthURL();
      expect(consumeState(badState)).toBe(false);
      expect(storage.getItem("oauthState")).toBeNull();
    }

    storage.setItem("oauthState", "{not-json");
    expect(consumeState("anything")).toBe(false);
    expect(storage.getItem("oauthState")).toBeNull();

    storage.setItem("oauthState", "null");
    expect(consumeState("anything")).toBe(false);
  });

  it("starting a new sign-in replaces the previous state", () => {
    const first = new URL(discordAuthURL()).searchParams.get("state");
    const second = new URL(discordAuthURL()).searchParams.get("state");

    expect(first).not.toBe(second);
    expect(consumeState(first)).toBe(false);
  });
});

describe("sign-in and auth route guards", () => {
  let storage;
  let replaceSpy;
  let authenticate;
  let signInRoute;
  let authRoute;

  beforeEach(async () => {
    storage = createMemoryStorage();
    replaceSpy = vi.fn();
    vi.stubGlobal("localStorage", storage);
    vi.stubGlobal("window", { location: { replace: replaceSpy } });
    setActivePinia(createPinia());

    const backend = await import("@/utilities/backend");
    authenticate = backend.authenticate;
    authenticate.mockReset();

    await import("@/router/index.js");
    signInRoute = capturedRoutes.find((r) => r.path === "/signin");
    authRoute = capturedRoutes.find((r) => r.path === "/auth");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("/signin replaces location with Discord authorize URL and cancels router navigation", () => {
    const result = signInRoute.beforeEnter();

    expect(result).toBe(false);
    expect(replaceSpy).toHaveBeenCalledTimes(1);
    const targetURL = new URL(replaceSpy.mock.calls[0][0]);
    expect(targetURL.origin + targetURL.pathname).toBe("https://discord.com/api/oauth2/authorize");
    expect(targetURL.searchParams.get("state")).toMatch(/^[0-9a-f]{64}$/);
  });

  it("/auth exchanges the code when state matches", async () => {
    const userData = { discordUser: { id: "42", username: "wol", discriminator: 0 }, characters: [] };
    authenticate.mockResolvedValueOnce(userData);

    const state = new URL(discordAuthURL()).searchParams.get("state");
    const result = authRoute.beforeEnter({ query: { code: "good-code", state } });

    expect(result).toBe("/");
    expect(authenticate).toHaveBeenCalledWith("good-code");
    expect(useAppStore().signingIn).toBe(true);

    await Promise.resolve();
    expect(useAppStore().isSignedIn).toBe(true);
    expect(useAppStore().signingIn).toBe(false);
  });

  it("/auth blocks login CSRF when state is missing or mismatched", () => {
    discordAuthURL();
    const result = authRoute.beforeEnter({ query: { code: "attacker-code", state: "wrong" } });

    expect(result).toBe("/");
    expect(authenticate).not.toHaveBeenCalled();
    expect(useAppStore().signingIn).toEqual({ sessionExpired: true });
  });

  it("/auth returns home without calling backend when consent is cancelled (no code)", () => {
    const state = new URL(discordAuthURL()).searchParams.get("state");
    const result = authRoute.beforeEnter({ query: { error: "access_denied", state } });

    expect(result).toBe("/");
    expect(authenticate).not.toHaveBeenCalled();
    expect(useAppStore().signingIn).toBe(false);
    expect(storage.getItem("oauthState")).toBeNull();
  });
});
