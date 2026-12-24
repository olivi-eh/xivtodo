import { useDb } from "../../utils/db";
import { getAuthContext, revokeSessionByHash } from "../../utils/session";

export default defineEventHandler(async (event) => {
  const auth = await getAuthContext(event);
  if (auth) {
    const db = useDb(event);
    await revokeSessionByHash(db, auth.sessionIdHash, auth.user.id);
  }
  await clearUserSession(event);
  return { ok: true };
});
