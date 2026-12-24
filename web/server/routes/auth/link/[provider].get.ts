import { sendRedirect } from "h3";
import { getConfiguredOAuthProviders, isOAuthProvider, setOAuthLinkIntent } from "../../../utils/oauth";
import { requireAuth } from "../../../utils/session";
import { apiError } from "../../../utils/validation";

export default defineEventHandler(async (event) => {
  const providerRaw = String(getRouterParam(event, "provider") ?? "").toLowerCase();
  if (!isOAuthProvider(providerRaw)) {
    throw apiError(400, "INVALID_OAUTH_PROVIDER", "Unsupported OAuth provider");
  }

  const configured = getConfiguredOAuthProviders(event);
  if (!configured[providerRaw]) {
    throw apiError(404, "OAUTH_PROVIDER_UNAVAILABLE", "OAuth provider is not configured");
  }

  const auth = await requireAuth(event);
  await setOAuthLinkIntent(event, auth.user.id, providerRaw);

  return sendRedirect(event, `/auth/${providerRaw}`);
});
