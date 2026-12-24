import { getScrapeJobForUser } from "../../services/characters";
import { useDb } from "../../utils/db";
import { requireAuth } from "../../utils/session";
import { apiError } from "../../utils/validation";

export default defineEventHandler(async (event) => {
  const auth = await requireAuth(event);
  const jobId = getRouterParam(event, "id") ?? "";
  if (!jobId || jobId.length > 128) {
    throw apiError(400, "INVALID_JOB_ID", "Invalid scrape job ID");
  }

  const db = useDb(event);
  return getScrapeJobForUser(db, auth.user.id, jobId);
});
