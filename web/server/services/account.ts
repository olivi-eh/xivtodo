import {
  characters,
  oauthAccounts,
  scrapeJobs,
  userCharacters,
  users,
  type Database,
  type OAuthProvider,
  type UserSettings,
} from "@xivtodo/db";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import type { PatchSettingsInput } from "../../shared/schemas/settings";
import type { AuthenticatedUser } from "../utils/session";
import { apiError } from "../utils/validation";

export const STALE_THRESHOLD_SECONDS = 48 * 3600; // 48 hours

export async function listLinkedAccounts(db: Database, userId: string) {
  return db
    .select({
      provider: oauthAccounts.provider,
      providerUsername: oauthAccounts.providerUsername,
      createdAt: oauthAccounts.createdAt,
    })
    .from(oauthAccounts)
    .where(eq(oauthAccounts.userId, userId))
    .orderBy(asc(oauthAccounts.createdAt));
}

export async function unlinkOAuthAccount(
  db: Database,
  userId: string,
  provider: OAuthProvider,
): Promise<void> {
  const accounts = await db
    .select({ provider: oauthAccounts.provider })
    .from(oauthAccounts)
    .where(eq(oauthAccounts.userId, userId));

  if (!accounts.some((acc) => acc.provider === provider)) {
    throw apiError(404, "PROVIDER_NOT_LINKED", "OAuth provider is not linked to this account");
  }

  if (accounts.length <= 1) {
    throw apiError(
      400,
      "LAST_PROVIDER_REQUIRED",
      "Cannot unlink your only sign-in provider. Link another provider first.",
    );
  }

  await db
    .delete(oauthAccounts)
    .where(and(eq(oauthAccounts.userId, userId), eq(oauthAccounts.provider, provider)));
}

export async function patchUserSettings(
  db: Database,
  user: AuthenticatedUser,
  patch: PatchSettingsInput,
  nowSec: number = Math.floor(Date.now() / 1000),
): Promise<UserSettings> {
  const nextSettings: UserSettings = {
    ...user.settings,
    ...patch,
  };

  await db
    .update(users)
    .set({
      settings: nextSettings,
      updatedAt: nowSec,
    })
    .where(eq(users.id, user.id));

  return nextSettings;
}

export async function updateUserDisplayName(
  db: Database,
  user: AuthenticatedUser,
  displayName: string,
  nowSec: number = Math.floor(Date.now() / 1000),
): Promise<string> {
  const trimmed = displayName.trim();
  await db
    .update(users)
    .set({
      displayName: trimmed,
      updatedAt: nowSec,
    })
    .where(eq(users.id, user.id));

  return trimmed;
}

export async function getUserBootstrap(
  db: Database,
  user: AuthenticatedUser,
  nowSec: number = Math.floor(Date.now() / 1000),
) {
  const [linkedAccounts, trackedRows] = await Promise.all([
    listLinkedAccounts(db, user.id),
    db
      .select({
        lodestoneId: characters.lodestoneId,
        name: characters.name,
        world: characters.world,
        dc: characters.dc,
        avatar: characters.avatar,
        profilePublic: characters.profilePublic,
        achievementsPrivate: characters.achievementsPrivate,
        isPublic: characters.isPublic,
        verifiedOwnerUserId: characters.verifiedOwnerUserId,
        lastScrapedAt: characters.lastScrapedAt,
        isInvalid: characters.isInvalid,
        position: userCharacters.position,
        addedAt: userCharacters.addedAt,
      })
      .from(userCharacters)
      .innerJoin(characters, eq(userCharacters.lodestoneId, characters.lodestoneId))
      .where(eq(userCharacters.userId, user.id))
      .orderBy(asc(userCharacters.position), asc(userCharacters.addedAt)),
  ]);

  const lodestoneIds = trackedRows.map((row) => row.lodestoneId);
  const activeScrapeJobs =
    lodestoneIds.length > 0
      ? await db
          .select({
            id: scrapeJobs.id,
            lodestoneId: scrapeJobs.lodestoneId,
            mode: scrapeJobs.mode,
            status: scrapeJobs.status,
            errorCode: scrapeJobs.errorCode,
            errorMessage: scrapeJobs.errorMessage,
            createdAt: scrapeJobs.createdAt,
            updatedAt: scrapeJobs.updatedAt,
            completedAt: scrapeJobs.completedAt,
          })
          .from(scrapeJobs)
          .where(
            and(
              inArray(scrapeJobs.lodestoneId, lodestoneIds),
              inArray(scrapeJobs.status, ["queued", "running"]),
            ),
          )
          .orderBy(desc(scrapeJobs.createdAt))
      : [];

  return {
    user: {
      id: user.id,
      displayName: user.displayName,
      claimCode: user.claimCode,
      settings: user.settings,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    linkedAccounts,
    characters: trackedRows.map((row) => ({
      lodestoneId: row.lodestoneId,
      name: row.name,
      world: row.world,
      dc: row.dc,
      avatar: row.avatar,
      profilePublic: row.profilePublic,
      achievementsPrivate: row.achievementsPrivate,
      isPublic: row.isPublic,
      isVerifiedOwner: row.verifiedOwnerUserId === user.id,
      lastScrapedAt: row.lastScrapedAt,
      isInvalid: row.isInvalid,
      position: row.position,
      stale: row.lastScrapedAt === null || nowSec - row.lastScrapedAt >= STALE_THRESHOLD_SECONDS,
    })),
    activeScrapeJobs,
  };
}
