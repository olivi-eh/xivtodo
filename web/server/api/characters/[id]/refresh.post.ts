import { assertUserTracksCharacter, enqueueCharacterScrape } from "../../../services/characters";
import { getCloudflareEnv, useDb } from "../../../utils/db";
import { enforceRateLimit } from "../../../utils/rate-limit";
import { requireAuth } from "../../../utils/session";
import { parseLodestoneIdParam } from "../../../utils/validation";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  await enforceRateLimit(event, "SCRAPE_RATE_LIMITER", `scrape:${auth.user.id}`);

  const lodestoneId = parseLodestoneIdParam(event);
  const db = useDb(event);
  await assertUserTracksCharacter(db, auth.user.id, lodestoneId);

  const cfEnv = getCloudflareEnv(event);
  const result = await enqueueCharacterScrape(db, cfEnv.SCRAPE_QUEUE, {
    lodestoneId,
    userId: auth.user.id,
    mode: "full",
    enforceCooldown: true,
  });

  setResponseStatus(event, 202);
  return {
    scrapeJob: result.job,
    deduplicated: result.deduplicated,
  };
});
