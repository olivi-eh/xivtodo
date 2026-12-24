import { deleteChecklistItem } from "../../../../services/checklist";
import { useDb } from "../../../../utils/db";
import { enforceRateLimit } from "../../../../utils/rate-limit";
import { requireAuth } from "../../../../utils/session";
import { apiError, parseLodestoneIdParam } from "../../../../utils/validation";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  await enforceRateLimit(event, "API_WRITE_RATE_LIMITER", `write:${auth.user.id}`);

  const lodestoneId = parseLodestoneIdParam(event);
  const itemId = getRouterParam(event, "itemId") ?? "";
  if (!itemId || itemId.length > 64) {
    throw apiError(400, "INVALID_ITEM_ID", "Invalid checklist item ID");
  }

  const db = useDb(event);
  await deleteChecklistItem(db, auth.user.id, lodestoneId, itemId);
  return { ok: true };
});
