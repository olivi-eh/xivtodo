import { listLinkedAccounts } from "../../services/account";
import { useDb } from "../../utils/db";
import { requireAuth } from "../../utils/session";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const db = useDb(event);
  const accounts = await listLinkedAccounts(db, auth.user.id);
  return { accounts };
});
