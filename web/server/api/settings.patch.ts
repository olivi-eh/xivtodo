import { PatchSettingsSchema } from "../../shared/schemas/settings";
import { patchUserSettings } from "../services/account";
import { useDb } from "../utils/db";
import { enforceRateLimit } from "../utils/rate-limit";
import { requireAuth } from "../utils/session";
import { readValidatedJsonBody } from "../utils/validation";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  await enforceRateLimit(event, "API_WRITE_RATE_LIMITER", `write:${auth.user.id}`);

  const patch = await readValidatedJsonBody(event, PatchSettingsSchema);
  const db = useDb(event);
  const settings = await patchUserSettings(db, auth.user, patch);
  return { settings };
});
