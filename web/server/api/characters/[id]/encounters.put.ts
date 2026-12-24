import { UpdateEncountersSchema } from "../../../../shared/schemas/characters";
import { updateCharacterEncounters } from "../../../services/characters";
import { useDb } from "../../../utils/db";
import { enforceRateLimit } from "../../../utils/rate-limit";
import { requireAuth } from "../../../utils/session";
import { parseLodestoneIdParam, readValidatedJsonBody } from "../../../utils/validation";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  await enforceRateLimit(event, "API_WRITE_RATE_LIMITER", `write:${auth.user.id}`);

  const lodestoneId = parseLodestoneIdParam(event);
  const { encounterIds } = await readValidatedJsonBody(event, UpdateEncountersSchema);
  const db = useDb(event);
  return updateCharacterEncounters(db, auth.user.id, lodestoneId, encounterIds);
});
