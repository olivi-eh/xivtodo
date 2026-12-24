import type { OAuthProvider } from "@xivtodo/db";
import { unlinkOAuthAccount } from "../../../services/account";
import { useDb } from "../../../utils/db";
import { enforceRateLimit } from "../../../utils/rate-limit";
import { requireAuth } from "../../../utils/session";
import { apiError } from "../../../utils/validation";

const VALID_PROVIDERS = new Set<OAuthProvider>(["discord", "google", "github"]);

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  await enforceRateLimit(event, "API_WRITE_RATE_LIMITER", `write:${auth.user.id}`);

  const provider = (getRouterParam(event, "provider") ?? "") as OAuthProvider;
  if (!VALID_PROVIDERS.has(provider)) {
    throw apiError(400, "INVALID_PROVIDER", "Unsupported OAuth provider");
  }

  const db = useDb(event);
  await unlinkOAuthAccount(db, auth.user.id, provider);
  return { ok: true };
});
