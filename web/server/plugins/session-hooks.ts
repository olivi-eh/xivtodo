import { sha256Hex } from "../utils/crypto";
import { revokeSessionByHash, verifySessionToken } from "../utils/session";
import { useDb } from "../utils/db";

export default defineNitroPlugin(() => {
  // Validate sealed session cookie against D1 on /api/_auth/session fetches
  sessionHooks.hook("fetch", async (session, event) => {
    const token = session.secure?.sessionToken;
    if (!token) {
      return;
    }

    const db = useDb(event);
    const verified = await verifySessionToken(db, token);
    if (!verified) {
      await clearUserSession(event);
      throw createError({
        statusCode: 401,
        statusMessage: "Session expired or revoked",
      });
    }
  });

  // Revoke D1 session row whenever clearUserSession() is invoked
  sessionHooks.hook("clear", async (session, event) => {
    const token = session.secure?.sessionToken;
    if (!token) {
      return;
    }

    try {
      const db = useDb(event);
      const idHash = await sha256Hex(token);
      await revokeSessionByHash(db, idHash);
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "session_clear_db_error",
          error: err instanceof Error ? err.message : String(err),
        }),
      );
    }
  });
});
