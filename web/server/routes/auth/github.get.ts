import { sendRedirect } from "h3";
import { completeOAuthCallback } from "../../utils/oauth";

export default defineOAuthGitHubEventHandler({
  config: {
    // Public profile identity only (no email requested)
    scope: [],
    emailRequired: false,
  },
  async onSuccess(event, { user }) {
    return completeOAuthCallback(event, "github", {
      providerUserId: String(user.id),
      username: user.login,
      displayName: user.name || user.login,
    });
  },
  onError(event, error) {
    console.error(
      JSON.stringify({
        event: "oauth_login_error",
        provider: "github",
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    return sendRedirect(event, "/?authError=oauth_failed");
  },
});
