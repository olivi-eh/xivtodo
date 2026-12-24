import { sessions, users, type Database, type UserSettings } from "@xivtodo/db";
import { and, desc, eq, gt } from "drizzle-orm";
import { getHeader, type H3Event } from "h3";
import { generateSessionToken, parseDeviceLabel, sha256Hex } from "./crypto";
import { useDb } from "./db";
import { apiError } from "./validation";

export const SESSION_TTL_SECONDS = 90 * 86400; // 90 days rolling expiry
export const LAST_USED_THROTTLE_SECONDS = 3600; // Update last_used_at at most once per hour

export interface AuthenticatedUser {
  id: string;
  displayName: string;
  claimCode: string;
  settings: UserSettings;
  createdAt: number;
  updatedAt: number;
}

export interface AuthContext {
  user: AuthenticatedUser;
  sessionIdHash: string;
}

export async function createSessionRecord(
  db: Database,
  userId: string,
  deviceLabel: string,
  nowSec: number = Math.floor(Date.now() / 1000),
): Promise<{ token: string; idHash: string; expiresAt: number }> {
  const token = generateSessionToken();
  const idHash = await sha256Hex(token);
  const expiresAt = nowSec + SESSION_TTL_SECONDS;

  await db.insert(sessions).values({
    idHash,
    userId,
    deviceLabel,
    lastUsedAt: nowSec,
    expiresAt,
    createdAt: nowSec,
  });

  return { token, idHash, expiresAt };
}

export async function verifySessionToken(
  db: Database,
  token: string,
  nowSec: number = Math.floor(Date.now() / 1000),
): Promise<AuthContext | null> {
  if (!token) return null;
  const idHash = await sha256Hex(token);

  const rows = await db
    .select({
      sessionIdHash: sessions.idHash,
      lastUsedAt: sessions.lastUsedAt,
      expiresAt: sessions.expiresAt,
      user: {
        id: users.id,
        displayName: users.displayName,
        claimCode: users.claimCode,
        settings: users.settings,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      },
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.idHash, idHash), gt(sessions.expiresAt, nowSec)))
    .limit(1);

  const match = rows[0];
  if (!match) {
    return null;
  }

  // Throttled rolling expiry & last_used_at write to minimize D1 writes
  if (nowSec - match.lastUsedAt >= LAST_USED_THROTTLE_SECONDS) {
    await db
      .update(sessions)
      .set({
        lastUsedAt: nowSec,
        expiresAt: nowSec + SESSION_TTL_SECONDS,
      })
      .where(eq(sessions.idHash, idHash));
  }

  return {
    user: match.user,
    sessionIdHash: match.sessionIdHash,
  };
}

export async function revokeSessionByHash(
  db: Database,
  idHash: string,
  userId?: string,
): Promise<boolean> {
  const condition = userId
    ? and(eq(sessions.idHash, idHash), eq(sessions.userId, userId))
    : eq(sessions.idHash, idHash);

  const deleted = await db.delete(sessions).where(condition).returning({ idHash: sessions.idHash });
  return deleted.length > 0;
}

export async function revokeAllSessionsForUser(db: Database, userId: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}

export async function listSessionsForUser(
  db: Database,
  userId: string,
  currentSessionIdHash: string,
  nowSec: number = Math.floor(Date.now() / 1000),
) {
  const rows = await db
    .select({
      idHash: sessions.idHash,
      deviceLabel: sessions.deviceLabel,
      lastUsedAt: sessions.lastUsedAt,
      expiresAt: sessions.expiresAt,
      createdAt: sessions.createdAt,
    })
    .from(sessions)
    .where(and(eq(sessions.userId, userId), gt(sessions.expiresAt, nowSec)))
    .orderBy(desc(sessions.lastUsedAt));

  return rows.map((row) => ({
    id: row.idHash,
    deviceLabel: row.deviceLabel,
    lastUsedAt: row.lastUsedAt,
    expiresAt: row.expiresAt,
    createdAt: row.createdAt,
    isCurrent: row.idHash === currentSessionIdHash,
  }));
}

export async function establishAuthSession(event: H3Event, userId: string): Promise<void> {
  const db = useDb(event);
  const deviceLabel = parseDeviceLabel(getHeader(event, "user-agent"));
  const { token } = await createSessionRecord(db, userId, deviceLabel);

  await replaceUserSession(event, {
    user: { id: userId },
    secure: { sessionToken: token },
  });
}

export async function getAuthContext(event: H3Event): Promise<AuthContext | null> {
  const cookieSession = await getUserSession(event);
  const token = cookieSession.secure?.sessionToken;
  if (!token) {
    return null;
  }

  const db = useDb(event);
  const verified = await verifySessionToken(db, token);
  if (!verified) {
    await clearUserSession(event);
    return null;
  }

  return verified;
}

export async function requireAuth(event: H3Event): Promise<AuthContext> {
  const auth = await getAuthContext(event);
  if (!auth) {
    throw apiError(401, "UNAUTHORIZED", "Authentication required");
  }
  return auth;
}
