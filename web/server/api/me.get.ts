import { getUserBootstrap } from "../services/account";
import { useDb } from "../utils/db";
import { requireAuth } from "../utils/session";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb(event);
  return getUserBootstrap(db, auth.user);
});
