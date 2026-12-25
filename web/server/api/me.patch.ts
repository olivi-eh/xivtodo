import { UpdateProfileSchema } from "../../shared/schemas/settings";
import { updateUserDisplayName } from "../services/account";
import { useDb } from "../utils/db";
import { enforceRateLimit } from "../utils/rate-limit";
import { requireAuth } from "../utils/session";
import { readValidatedJsonBody } from "../utils/validation";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  await enforceRateLimit(event, "API_WRITE_RATE_LIMITER", `write:${auth.user.id}`);

  const body = await readValidatedJsonBody(event, UpdateProfileSchema);
  const db = useDb(event);
  const displayName = await updateUserDisplayName(db, auth.user, body.displayName);
  return { displayName };
});
