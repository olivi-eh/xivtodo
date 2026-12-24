import { PutChecklistSchema } from "../../../../../shared/schemas/checklist";
import { replaceChecklist } from "../../../../services/checklist";
import { useDb } from "../../../../utils/db";
import { enforceRateLimit } from "../../../../utils/rate-limit";
import { requireAuth } from "../../../../utils/session";
import { parseLodestoneIdParam, readValidatedJsonBody } from "../../../../utils/validation";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  await enforceRateLimit(event, "API_WRITE_RATE_LIMITER", `write:${auth.user.id}`);

  const lodestoneId = parseLodestoneIdParam(event);
  const input = await readValidatedJsonBody(event, PutChecklistSchema);
  const db = useDb(event);

  const items = await replaceChecklist(db, auth.user.id, lodestoneId, input);
  return { items };
});
