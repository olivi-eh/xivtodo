import { removeCharacterForUser } from "../../../services/characters";
import { useDb } from "../../../utils/db";
import { enforceRateLimit } from "../../../utils/rate-limit";
import { requireAuth } from "../../../utils/session";
import { parseLodestoneIdParam } from "../../../utils/validation";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  await enforceRateLimit(event, "API_WRITE_RATE_LIMITER", `write:${auth.user.id}`);

  const lodestoneId = parseLodestoneIdParam(event);
  const db = useDb(event);
  await removeCharacterForUser(db, auth.user.id, lodestoneId);
  return { ok: true };
});
