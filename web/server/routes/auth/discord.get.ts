import { sendRedirect } from "h3";
import { completeOAuthCallback } from "../../utils/oauth";

export default defineOAuthDiscordEventHandler({
  config: {
    scope: ["identify"],
    emailRequired: false,
  },
  async onSuccess(event, { user }) {
    return completeOAuthCallback(event, "discord", {
      providerUserId: String(user.id),
      username: user.username,
      displayName: user.global_name || user.username,
    });
  },
  onError(event, error) {
    console.error(
      JSON.stringify({
        event: "oauth_login_error",
        provider: "discord",
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    return sendRedirect(event, "/?authError=oauth_failed");
  },
});
