import { createDb, sessions, users } from "@xivtodo/db";
import { applyD1Migrations, env } from "cloudflare:test";
import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import { UpdateProfileSchema } from "../shared/schemas/settings";
import {
  listLinkedAccounts,
  patchUserSettings,
  unlinkOAuthAccount,
  updateUserDisplayName,
} from "../server/services/account";
import {
  isOAuthProvider,
  resolveOAuthUser,
  signLinkIntent,
  verifyLinkIntent,
} from "../server/utils/oauth";
import {
  createSessionRecord,
  LAST_USED_THROTTLE_SECONDS,
  listSessionsForUser,
  revokeAllSessionsForUser,
  revokeSessionByHash,
  SESSION_TTL_SECONDS,
  verifySessionToken,
} from "../server/utils/session";

describe("Auth, OAuth linking, and D1 sessions", () => {
  beforeAll(async () => {
    await applyD1Migrations(env.DB, env.TEST_MIGRATIONS!);
  });

  it("creates users via OAuth, links providers, prevents hijacking, and blocks unlinking last provider", async () => {
    const db = createDb(env.DB);
    const now = 1750000000;

    const created = await resolveOAuthUser(
      db,
      "discord",
      { providerUserId: "disc-1", username: "wol", displayName: "Warrior" },
      undefined,
      now,
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.isNewUser).toBe(true);

    // Repeat login resolves to same user
    const relogin = await resolveOAuthUser(
      db,
      "discord",
      { providerUserId: "disc-1", username: "wol_renamed", displayName: "Warrior" },
      undefined,
      now + 60,
    );
    expect(relogin).toEqual({ ok: true, userId: created.userId, isNewUser: false });

    // Cannot unlink only remaining provider
    await expect(unlinkOAuthAccount(db, created.userId, "discord")).rejects.toMatchObject({
      statusCode: 400,
    });

    // Link a second provider (GitHub) to same account
    const linked = await resolveOAuthUser(
      db,
      "github",
      { providerUserId: "gh-1", username: "wol-gh", displayName: "Warrior" },
      created.userId,
      now + 120,
    );
    expect(linked).toEqual({ ok: true, userId: created.userId, isNewUser: false });
    expect(await listLinkedAccounts(db, created.userId)).toHaveLength(2);

    // Another user cannot link an already-linked provider account
    const secondUser = await resolveOAuthUser(
      db,
      "discord",
      { providerUserId: "disc-2", username: "other", displayName: "Other" },
      undefined,
      now + 130,
    );
    expect(secondUser.ok).toBe(true);
    if (!secondUser.ok) return;

    const conflict = await resolveOAuthUser(
      db,
      "github",
      { providerUserId: "gh-1", username: "wol-gh", displayName: "Warrior" },
      secondUser.userId,
      now + 140,
    );
    expect(conflict).toEqual({ ok: false, code: "ACCOUNT_ALREADY_LINKED" });

    // Unlinking Discord now succeeds since GitHub remains
    await unlinkOAuthAccount(db, created.userId, "discord");
    const remaining = await listLinkedAccounts(db, created.userId);
    expect(remaining).toHaveLength(1);
    expect(remaining[0]?.provider).toBe("github");
  });

  it("stores hashed sessions, throttles last_used_at updates, and supports single and global revocation", async () => {
    const db = createDb(env.DB);
    const t0 = 1750000000;

    const created = await resolveOAuthUser(
      db,
      "discord",
      { providerUserId: "disc-sess", username: "sessuser", displayName: "Sess User" },
      undefined,
      t0,
    );
    if (!created.ok) throw new Error("expected user");

    const s1 = await createSessionRecord(db, created.userId, "Chrome on macOS", t0);
    const s2 = await createSessionRecord(db, created.userId, "Safari on iOS", t0 + 10);

    // Raw token is never stored in DB; only SHA-256 hash
    expect(s1.idHash).toMatch(/^[a-f0-9]{64}$/);
    expect(s1.idHash).not.toBe(s1.token);

    // Verify within throttle window: lastUsedAt stays at t0
    const auth1 = await verifySessionToken(db, s1.token, t0 + 60);
    expect(auth1?.user.id).toBe(created.userId);
    const [rowBefore] = await db.select().from(sessions).where(eq(sessions.idHash, s1.idHash));
    expect(rowBefore?.lastUsedAt).toBe(t0);

    // Verify after throttle window: lastUsedAt and rolling expiresAt advance
    const tLater = t0 + LAST_USED_THROTTLE_SECONDS + 5;
    await verifySessionToken(db, s1.token, tLater);
    const [rowAfter] = await db.select().from(sessions).where(eq(sessions.idHash, s1.idHash));
    expect(rowAfter?.lastUsedAt).toBe(tLater);
    expect(rowAfter?.expiresAt).toBe(tLater + SESSION_TTL_SECONDS);

    // Expired token is rejected
    expect(await verifySessionToken(db, s1.token, tLater + SESSION_TTL_SECONDS + 1)).toBeNull();

    // List active sessions flags current session
    const active = await listSessionsForUser(db, created.userId, s1.idHash, tLater);
    expect(active).toHaveLength(2);
    expect(active.find((s) => s.id === s1.idHash)?.isCurrent).toBe(true);

    // Single-device revoke removes only s2
    expect(await revokeSessionByHash(db, s2.idHash, created.userId)).toBe(true);
    expect(await verifySessionToken(db, s2.token, tLater)).toBeNull();
    expect(await verifySessionToken(db, s1.token, tLater)).not.toBeNull();

    // Patch settings updates only provided fields (including System themeOption = 2)
    const updatedSettings = await patchUserSettings(
      db,
      auth1!.user,
      { spoilersOption: 2, themeOption: 2 },
      tLater,
    );
    expect(updatedSettings).toEqual({
      spoilersOption: 2,
      patchNumsOption: 0,
      themeOption: 2,
      latestNewsSeen: 0,
      latestCountdownSeen: 0,
    });

    // Update custom display name and validate schema constraints
    expect(UpdateProfileSchema.parse({ displayName: "  Finiks  " })).toEqual({
      displayName: "Finiks",
    });
    expect(() => UpdateProfileSchema.parse({ displayName: "   " })).toThrow();
    expect(() => UpdateProfileSchema.parse({ displayName: "a".repeat(65) })).toThrow();

    const savedName = await updateUserDisplayName(db, auth1!.user, "  Finiks  ", tLater + 10);
    expect(savedName).toBe("Finiks");
    const [updatedUser] = await db.select().from(users).where(eq(users.id, created.userId));
    expect(updatedUser?.displayName).toBe("Finiks");

    // Global revoke removes remaining sessions
    await revokeAllSessionsForUser(db, created.userId);
    expect(await verifySessionToken(db, s1.token, tLater)).toBeNull();
  });

  it("signs and verifies short-lived HMAC link-intent tokens and supports Google/GitHub sign-up", async () => {
    const db = createDb(env.DB);
    const secret = "test-session-password-at-least-32-chars-long";
    const now = 1750000500;

    expect(isOAuthProvider("discord")).toBe(true);
    expect(isOAuthProvider("google")).toBe(true);
    expect(isOAuthProvider("github")).toBe(true);
    expect(isOAuthProvider("apple")).toBe(false);

    // Google sign-up and subsequent GitHub link
    const googleUser = await resolveOAuthUser(
      db,
      "google",
      { providerUserId: "google-sub-123", username: "Google WoL", displayName: "Google WoL" },
      undefined,
      now,
    );
    expect(googleUser.ok).toBe(true);
    if (!googleUser.ok) return;

    const token = await signLinkIntent(
      { userId: googleUser.userId, provider: "github", exp: now + 300 },
      secret,
    );

    // Valid token verifies for the matching provider before expiry
    expect(await verifyLinkIntent(token, "github", secret, now + 60)).toBe(googleUser.userId);

    // Wrong provider, expired, tampered, or wrong secret all return null
    expect(await verifyLinkIntent(token, "google", secret, now + 60)).toBeNull();
    expect(await verifyLinkIntent(token, "github", secret, now + 300)).toBeNull();
    expect(await verifyLinkIntent(`${token}x`, "github", secret, now + 60)).toBeNull();
    expect(await verifyLinkIntent(token, "github", "different-secret", now + 60)).toBeNull();
    expect(await verifyLinkIntent(undefined, "github", secret, now + 60)).toBeNull();

    // Link Discord & GitHub onto the Google-created account
    const linkGh = await resolveOAuthUser(
      db,
      "github",
      { providerUserId: "gh-999", username: "ghwol", displayName: "GH WoL" },
      googleUser.userId,
      now + 10,
    );
    const linkDisc = await resolveOAuthUser(
      db,
      "discord",
      { providerUserId: "disc-999", username: "discwol", displayName: "Disc WoL" },
      googleUser.userId,
      now + 20,
    );
    expect(linkGh.ok).toBe(true);
    expect(linkDisc.ok).toBe(true);
    expect(await listLinkedAccounts(db, googleUser.userId)).toHaveLength(3);
  });
});
