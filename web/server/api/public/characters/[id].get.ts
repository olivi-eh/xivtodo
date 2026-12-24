import { getPublicCharacterProfile } from "../../../services/characters";
import { useDb } from "../../../utils/db";
import { apiError, parseLodestoneIdParam } from "../../../utils/validation";

export default defineEventHandler(async (event) => {
  const lodestoneId = parseLodestoneIdParam(event);
  const db = useDb(event);

  const profile = await getPublicCharacterProfile(db, lodestoneId);
  if (!profile) {
    throw apiError(404, "PUBLIC_CHARACTER_NOT_FOUND", "Character not found or not public");
  }

  setHeader(event, "Cache-Control", "public, max-age=300, s-maxage=600");
  return profile;
});
