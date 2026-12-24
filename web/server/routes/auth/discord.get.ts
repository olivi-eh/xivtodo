import { useDb } from "../../utils/db";
import { resolveOAuthUser } from "../../utils/oauth";
import { enforceRateLimit, getClientIp } from "../../utils/rate-limit";
import { establishAuthSession } from "../../utils/session";

export default defineOAuthDiscordEventHandler({
  config: {
    scope: ["identify"],
    emailRequired: false,
  },
  async onSuccess(event, { user }) {
    await enforceRateLimit(event, "AUTH_RATE_LIMITER", `auth:discord:${getClientIp(event)}`);

    const db = useDb(event);
    const resolved = await resolveOAuthUser(db, "discord", {
      providerUserId: String(user.id),
      username: user.username,
      displayName: user.global_name || user.username,
    });

    if (!resolved.ok) {
      return sendRedirect(event, "/?authError=account_already_linked");
    }

    await establishAuthSession(event, resolved.userId);
    console.info(
      JSON.stringify({
        event: "oauth_login_success",
        provider: "discord",
        userId: resolved.userId,
        isNewUser: resolved.isNewUser,
      }),
    );

    return sendRedirect(event, "/");
  },
  onError(event, error) {
    console.error(
      JSON.stringify({
        event: "oauth_login_error",
        provider: "discord",
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    return sendRedirect(event, "/?authError=discord_oauth_failed");
  },
});
