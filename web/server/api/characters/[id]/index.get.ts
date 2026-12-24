import { getTrackedCharacterDetail } from "../../../services/characters";
import { useDb } from "../../../utils/db";
import { requireAuth } from "../../../utils/session";
import { parseLodestoneIdParam } from "../../../utils/validation";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const lodestoneId = parseLodestoneIdParam(event);
  const db = useDb(event);
  return getTrackedCharacterDetail(db, auth.user.id, lodestoneId);
});
