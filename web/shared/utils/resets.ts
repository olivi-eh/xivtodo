import type { ChecklistKind } from "@xivtodo/db";

const SECONDS_PER_DAY = 86400;
const SECONDS_PER_WEEK = 7 * SECONDS_PER_DAY;
const DAILY_RESET_UTC_HOUR = 15; // 15:00 UTC
const WEEKLY_RESET_UTC_DAY = 2; // Tuesday (0 = Sunday)
const WEEKLY_RESET_UTC_HOUR = 8; // 08:00 UTC

/**
 * Returns the Unix timestamp (seconds) of the most recent FFXIV daily reset (15:00 UTC)
 * at or before `nowSec`.
 */
export function getLastDailyReset(nowSec: number = Math.floor(Date.now() / 1000)): number {
  const date = new Date(nowSec * 1000);
  const todayResetMs = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    DAILY_RESET_UTC_HOUR,
    0,
    0,
    0,
  );
  const todayResetSec = Math.floor(todayResetMs / 1000);
  return nowSec >= todayResetSec ? todayResetSec : todayResetSec - SECONDS_PER_DAY;
}

/**
 * Returns the Unix timestamp (seconds) of the next FFXIV daily reset (15:00 UTC) strictly after `nowSec`.
 */
export function getNextDailyReset(nowSec: number = Math.floor(Date.now() / 1000)): number {
  return getLastDailyReset(nowSec) + SECONDS_PER_DAY;
}

/**
 * Returns the Unix timestamp (seconds) of the most recent FFXIV weekly reset (Tuesday 08:00 UTC)
 * at or before `nowSec`.
 */
export function getLastWeeklyReset(nowSec: number = Math.floor(Date.now() / 1000)): number {
  const date = new Date(nowSec * 1000);
  const dayOfWeek = date.getUTCDay();
  const daysSinceTuesday = (dayOfWeek - WEEKLY_RESET_UTC_DAY + 7) % 7;
  const candidateMs = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate() - daysSinceTuesday,
    WEEKLY_RESET_UTC_HOUR,
    0,
    0,
    0,
  );
  const candidateSec = Math.floor(candidateMs / 1000);
  return nowSec >= candidateSec ? candidateSec : candidateSec - SECONDS_PER_WEEK;
}

/**
 * Returns the Unix timestamp (seconds) of the next FFXIV weekly reset (Tuesday 08:00 UTC) strictly after `nowSec`.
 */
export function getNextWeeklyReset(nowSec: number = Math.floor(Date.now() / 1000)): number {
  return getLastWeeklyReset(nowSec) + SECONDS_PER_WEEK;
}

/**
 * Evaluates whether a checklist item is currently completed based on its `lastCompletedAt` timestamp.
 * - `daily`: completed if `lastCompletedAt >= getLastDailyReset(nowSec)`
 * - `weekly`: completed if `lastCompletedAt >= getLastWeeklyReset(nowSec)`
 * - `adhoc`: never resets; completed if `lastCompletedAt !== null`
 */
export function isChecklistItemCompleted(
  kind: ChecklistKind,
  lastCompletedAt: number | null,
  nowSec: number = Math.floor(Date.now() / 1000),
): boolean {
  if (lastCompletedAt === null) return false;
  if (kind === "adhoc") return true;
  if (kind === "daily") return lastCompletedAt >= getLastDailyReset(nowSec);
  return lastCompletedAt >= getLastWeeklyReset(nowSec);
}
