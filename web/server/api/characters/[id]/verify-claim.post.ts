import { verifyCharacterClaim } from "../../../services/characters";
import { getCloudflareEnv, useDb } from "../../../utils/db";
import { enforceRateLimit } from "../../../utils/rate-limit";
import { requireAuth } from "../../../utils/session";
import { parseLodestoneIdParam } from "../../../utils/validation";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  await enforceRateLimit(event, "SCRAPE_RATE_LIMITER", `claim:${auth.user.id}`);

  const lodestoneId = parseLodestoneIdParam(event);
  const db = useDb(event);
  const cfEnv = getCloudflareEnv(event);
  return verifyCharacterClaim(db, cfEnv.LITESTONE, auth.user, lodestoneId);
});
