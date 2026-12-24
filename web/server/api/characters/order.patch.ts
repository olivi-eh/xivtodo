import { ReorderCharactersSchema } from "../../../shared/schemas/characters";
import { reorderUserCharacters } from "../../services/characters";
import { useDb } from "../../utils/db";
import { enforceRateLimit } from "../../utils/rate-limit";
import { requireAuth } from "../../utils/session";
import { readValidatedJsonBody } from "../../utils/validation";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  await enforceRateLimit(event, "API_WRITE_RATE_LIMITER", `write:${auth.user.id}`);

  const { lodestoneIds } = await readValidatedJsonBody(event, ReorderCharactersSchema);
  const db = useDb(event);
  await reorderUserCharacters(db, auth.user.id, lodestoneIds);
  return { ok: true };
});
