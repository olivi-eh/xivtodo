import {
  DEFAULT_USER_SETTINGS,
  oauthAccounts,
  users,
  type Database,
  type OAuthProvider,
} from "@xivtodo/db";
import { and, eq } from "drizzle-orm";
import { generateClaimCode } from "./crypto";

export interface OAuthProfile {
  providerUserId: string;
  username: string;
  displayName: string;
}

export type ResolveOAuthResult =
  | { ok: true; userId: string; isNewUser: boolean }
  | { ok: false; code: "ACCOUNT_ALREADY_LINKED" };

/**
 * Provider-agnostic OAuth login / sign-up / account-linking resolver.
 * Ready for Discord today and Google / GitHub later without changing schema or core auth logic.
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
