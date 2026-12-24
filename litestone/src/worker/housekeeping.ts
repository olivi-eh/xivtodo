import { createDb, scrapeJobs, sessions } from "@xivtodo/db";
import { and, inArray, lte } from "drizzle-orm";

export const STUCK_JOB_TIMEOUT_SECONDS = 60 * 60; // 1 hour
export const SCRAPE_JOB_RETENTION_SECONDS = 30 * 86400; // 30 days

export interface HousekeepingReport {
  skipped: boolean;
  expiredSessionsDeleted: number;
  stuckJobsFailed: number;
  oldJobsDeleted: number;
}

/**
 * Daily D1 housekeeping run alongside the canary Cron Trigger:
 * - Removes expired session rows (uses `idx_sessions_expires_at`)
 * - Fails stuck queued/running scrape jobs older than 1 hour so a lost workflow
 *   never permanently blocks future scrapes for a character
 * - Prunes terminal scrape_jobs older than 30 days (uses `idx_scrape_jobs_created_at`)
 */
export async function runHousekeeping(
  env: Pick<Env, "DB">,
  nowSec: number = Math.floor(Date.now() / 1000),
): Promise<HousekeepingReport> {
  if (!env.DB) {
    console.warn(JSON.stringify({ event: "housekeeping_skipped", reason: "DB binding missing" }));
    return {
      skipped: true,
      expiredSessionsDeleted: 0,
      stuckJobsFailed: 0,
      oldJobsDeleted: 0,
    };
  }

  const db = createDb(env.DB);
  const stuckCutoff = nowSec - STUCK_JOB_TIMEOUT_SECONDS;
  const retentionCutoff = nowSec - SCRAPE_JOB_RETENTION_SECONDS;

  const [expiredSessions, stuckJobs, oldJobs] = await Promise.all([
    db
      .delete(sessions)
      .where(lte(sessions.expiresAt, nowSec))
      .returning({ idHash: sessions.idHash }),
    db
      .update(scrapeJobs)
      .set({
        status: "failed",
        errorCode: "WORKFLOW_TIMEOUT",
        errorMessage: "Scrape job exceeded maximum runtime",
        updatedAt: nowSec,
        completedAt: nowSec,
      })
      .where(
        and(
          inArray(scrapeJobs.status, ["queued", "running"]),
          lte(scrapeJobs.updatedAt, stuckCutoff),
        ),
      )
      .returning({ id: scrapeJobs.id }),
    db
      .delete(scrapeJobs)
      .where(
        and(
          inArray(scrapeJobs.status, ["done", "failed"]),
          lte(scrapeJobs.createdAt, retentionCutoff),
        ),
      )
      .returning({ id: scrapeJobs.id }),
  ]);

  const report: HousekeepingReport = {
    skipped: false,
    expiredSessionsDeleted: expiredSessions.length,
    stuckJobsFailed: stuckJobs.length,
    oldJobsDeleted: oldJobs.length,
  };

  console.log(JSON.stringify({ event: "housekeeping_done", ...report }));
  return report;
}
