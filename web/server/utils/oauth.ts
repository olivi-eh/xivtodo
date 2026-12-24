import {
  DEFAULT_USER_SETTINGS,
  oauthAccounts,
  users,
  type Database,
  type OAuthProvider,
} from "@xivtodo/db";
import { and, eq } from "drizzle-orm";
import { deleteCookie, getCookie, sendRedirect, setCookie, type H3Event } from "h3";
import { generateClaimCode } from "./crypto";
import { useDb } from "./db";
import { enforceRateLimit, getClientIp } from "./rate-limit";
import { establishAuthSession, getAuthContext } from "./session";

export const OAUTH_PROVIDERS = ["discord", "google", "github"] as const;
export const OAUTH_LINK_COOKIE = "xivtodo_oauth_link";
export const OAUTH_LINK_TTL_SECONDS = 300; // 5 minutes

export interface OAuthProfile {
  providerUserId: string;
  username: string;
  displayName: string;
}

export type ResolveOAuthResult =
  | { ok: true; userId: string; isNewUser: boolean }
  | { ok: false; code: "ACCOUNT_ALREADY_LINKED" };

export type ConfiguredOAuthProviders = Record<OAuthProvider, boolean>;

export function isOAuthProvider(value: string): value is OAuthProvider {
  return (OAUTH_PROVIDERS as readonly string[]).includes(value);
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function timingSafeEqualStrings(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hmacSha256Base64Url(message: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return bytesToBase64Url(new Uint8Array(sig));
}

/**
 * Signs a short-lived account-linking intent payload (`userId.provider.exp.sig`)
 * so an OAuth callback only links to the signed-in user who explicitly clicked "Connect".
 */
export async function signLinkIntent(
  payload: { userId: string; provider: OAuthProvider; exp: number },
  secret: string,
): Promise<string> {
  const body = `${payload.userId}.${payload.provider}.${payload.exp}`;
  const sig = await hmacSha256Base64Url(body, secret);
  return `${body}.${sig}`;
}

/**
 * Verifies a signed link-intent token and returns the intended `userId`, or `null`
 * if malformed, tampered, expired, or for a different provider.
 */
export async function verifyLinkIntent(
  token: string | undefined,
  expectedProvider: OAuthProvider,
  secret: string,
  nowSec: number = Math.floor(Date.now() / 1000),
): Promise<string | null> {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;

  const [userId, provider, expRaw, providedSig] = parts as [string, string, string, string];
  if (!userId || provider !== expectedProvider) return null;

  const exp = Number.parseInt(expRaw, 10);
  if (!Number.isFinite(exp) || exp <= nowSec) return null;

  const expectedSig = await hmacSha256Base64Url(`${userId}.${provider}.${exp}`, secret);
  if (!timingSafeEqualStrings(providedSig, expectedSig)) return null;

  return userId;
}

function getLinkSecret(event: H3Event): string {
  const config = useRuntimeConfig(event);
  return String(config.session?.password || "");
}

export async function setOAuthLinkIntent(
  event: H3Event,
  userId: string,
  provider: OAuthProvider,
): Promise<void> {
  const secret = getLinkSecret(event);
  if (!secret) {
    throw createError({ statusCode: 500, statusMessage: "Session secret is not configured" });
  }
  const nowSec = Math.floor(Date.now() / 1000);
  const token = await signLinkIntent(
    { userId, provider, exp: nowSec + OAUTH_LINK_TTL_SECONDS },
    secret,
  );
  setCookie(event, OAUTH_LINK_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/auth",
    maxAge: OAUTH_LINK_TTL_SECONDS,
  });
}

export async function consumeOAuthLinkIntent(
  event: H3Event,
  provider: OAuthProvider,
): Promise<{ attempted: boolean; userId: string | null }> {
  const raw = getCookie(event, OAUTH_LINK_COOKIE);
  if (!raw) {
    return { attempted: false, userId: null };
  }
  deleteCookie(event, OAUTH_LINK_COOKIE, { path: "/auth" });
  const userId = await verifyLinkIntent(raw, provider, getLinkSecret(event));
  return { attempted: true, userId };
}

export function getConfiguredOAuthProviders(event: H3Event): ConfiguredOAuthProviders {
  const oauth = useRuntimeConfig(event).oauth as
    | Record<string, { clientId?: string; clientSecret?: string } | undefined>
    | undefined;
  return {
    discord: Boolean(oauth?.discord?.clientId && oauth?.discord?.clientSecret),
    // Google OAuth is deferred for now (kept as "Coming soon" in Settings UI)
    google: false,
    github: Boolean(oauth?.github?.clientId && oauth?.github?.clientSecret),
  };
}

/**
 * Provider-agnostic OAuth login / sign-up / account-linking resolver.
 */
export async function resolveOAuthUser(
  db: Database,
  provider: OAuthProvider,
  profile: OAuthProfile,
  linkToUserId?: string,
  nowSec: number = Math.floor(Date.now() / 1000),
): Promise<ResolveOAuthResult> {
  const existing = await db
    .select({
      userId: oauthAccounts.userId,
      providerUsername: oauthAccounts.providerUsername,
    })
    .from(oauthAccounts)
    .where(
      and(
        eq(oauthAccounts.provider, provider),
        eq(oauthAccounts.providerUserId, profile.providerUserId),
      ),
    )
    .limit(1);

  const match = existing[0];

  if (linkToUserId) {
    if (match && match.userId !== linkToUserId) {
      return { ok: false, code: "ACCOUNT_ALREADY_LINKED" };
    }
    if (!match) {
      await db.insert(oauthAccounts).values({
        provider,
        providerUserId: profile.providerUserId,
        userId: linkToUserId,
        providerUsername: profile.username,
        createdAt: nowSec,
      });
    }
    return { ok: true, userId: linkToUserId, isNewUser: false };
  }

  if (match) {
    // Keep cached provider username fresh on login
    if (match.providerUsername !== profile.username) {
      await db
        .update(oauthAccounts)
        .set({ providerUsername: profile.username })
        .where(
          and(
            eq(oauthAccounts.provider, provider),
            eq(oauthAccounts.providerUserId, profile.providerUserId),
          ),
        );
    }
    return { ok: true, userId: match.userId, isNewUser: false };
  }

  const userId = crypto.randomUUID();
  const claimCode = generateClaimCode();

  await db.batch([
    db.insert(users).values({
      id: userId,
      displayName: profile.displayName || profile.username,
      claimCode,
      settings: DEFAULT_USER_SETTINGS,
      createdAt: nowSec,
      updatedAt: nowSec,
    }),
    db.insert(oauthAccounts).values({
      provider,
      providerUserId: profile.providerUserId,
      userId,
      providerUsername: profile.username,
      createdAt: nowSec,
    }),
  ]);

  return { ok: true, userId, isNewUser: true };
}

/**
 * Shared post-OAuth handler for Discord, Google, and GitHub callbacks.
 * Supports both normal sign-in and explicit account linking from Settings.
 */
export async function completeOAuthCallback(
  event: H3Event,
  provider: OAuthProvider,
  profile: OAuthProfile,
) {
  await enforceRateLimit(event, "AUTH_RATE_LIMITER", `auth:${provider}:${getClientIp(event)}`);

  const db = useDb(event);
  const linkIntent = await consumeOAuthLinkIntent(event, provider);

  if (linkIntent.attempted) {
    const auth = await getAuthContext(event);
    if (!linkIntent.userId || !auth || auth.user.id !== linkIntent.userId) {
      return sendRedirect(event, "/settings?tab=account&authError=link_session_mismatch");
    }

    const resolved = await resolveOAuthUser(db, provider, profile, auth.user.id);
    if (!resolved.ok) {
      return sendRedirect(event, "/settings?tab=account&authError=account_already_linked");
    }

    console.info(
      JSON.stringify({
        event: "oauth_account_linked",
        provider,
        userId: auth.user.id,
      }),
    );
    return sendRedirect(event, `/settings?tab=account&linked=${provider}`);
  }

  const resolved = await resolveOAuthUser(db, provider, profile);
  if (!resolved.ok) {
    return sendRedirect(event, "/?authError=account_already_linked");
  }

  await establishAuthSession(event, resolved.userId);
  console.info(
    JSON.stringify({
      event: "oauth_login_success",
      provider,
      userId: resolved.userId,
      isNewUser: resolved.isNewUser,
    }),
  );

  return sendRedirect(event, "/");
}
