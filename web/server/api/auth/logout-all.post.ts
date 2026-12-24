import { useDb } from "../../utils/db";
import { requireAuth, revokeAllSessionsForUser } from "../../utils/session";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb(event);
  await revokeAllSessionsForUser(db, auth.user.id);
  await clearUserSession(event);
  return { ok: true };
});
