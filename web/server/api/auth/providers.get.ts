import { getConfiguredOAuthProviders } from "../../utils/oauth";

export default defineEventHandler((event) => {
  return {
    providers: getConfiguredOAuthProviders(event),
  };
});
