import { useDb } from "../../../utils/db";
import { requireAuth, revokeSessionByHash } from "../../../utils/session";
import { apiError } from "../../../utils/validation";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const targetId = getRouterParam(event, "id") ?? "";
  if (!/^[a-f0-9]{64}$/.test(targetId)) {
    throw apiError(400, "INVALID_SESSION_ID", "Invalid session identifier");
  }

  const db = useDb(event);
  const deleted = await revokeSessionByHash(db, targetId, auth.user.id);
  if (!deleted) {
    throw apiError(404, "SESSION_NOT_FOUND", "Session not found");
  }

  if (targetId === auth.sessionIdHash) {
    await clearUserSession(event);
  }

  return { ok: true };
});
