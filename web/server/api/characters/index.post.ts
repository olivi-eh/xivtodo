import { AddCharacterSchema } from "../../../shared/schemas/characters";
import { addCharacterForUser } from "../../services/characters";
import { getCloudflareEnv, useDb } from "../../utils/db";
import { enforceRateLimit } from "../../utils/rate-limit";
import { requireAuth } from "../../utils/session";
import { readValidatedJsonBody } from "../../utils/validation";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  await enforceRateLimit(event, "SCRAPE_RATE_LIMITER", `scrape:${auth.user.id}`);

  const { lodestoneId } = await readValidatedJsonBody(event, AddCharacterSchema);
  const db = useDb(event);
  const cfEnv = getCloudflareEnv(event);

  const result = await addCharacterForUser(db, cfEnv.SCRAPE_QUEUE, auth.user.id, lodestoneId);
  setResponseStatus(event, result.scrapeJob ? 202 : result.alreadyTracked ? 200 : 201);
  return result;
});
