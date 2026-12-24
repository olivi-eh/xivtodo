import { CreateChecklistItemSchema } from "../../../../../shared/schemas/checklist";
import { createChecklistItem } from "../../../../services/checklist";
import { useDb } from "../../../../utils/db";
import { enforceRateLimit } from "../../../../utils/rate-limit";
import { requireAuth } from "../../../../utils/session";
import { parseLodestoneIdParam, readValidatedJsonBody } from "../../../../utils/validation";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  await enforceRateLimit(event, "API_WRITE_RATE_LIMITER", `write:${auth.user.id}`);

  const lodestoneId = parseLodestoneIdParam(event);
  const input = await readValidatedJsonBody(event, CreateChecklistItemSchema);
  const db = useDb(event);

  const item = await createChecklistItem(db, auth.user.id, lodestoneId, input);
  setResponseStatus(event, 201);
  return { item };
});
