import { useDb } from "../../utils/db";
import { listSessionsForUser, requireAuth } from "../../utils/session";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb(event);
  const sessions = await listSessionsForUser(db, auth.user.id, auth.sessionIdHash);
  return { sessions };
});
