export type EventStatus = "upcoming" | "active" | "ongoing" | "ended";

export function getEventStatus(
  event: { start?: number; end?: number },
  nowSec: number = Math.floor(Date.now() / 1000),
): EventStatus {
  if (event.end !== undefined && nowSec > event.end) {
    return "ended";
  }
  if (event.start !== undefined && nowSec < event.start) {
    return "upcoming";
  }
  if (event.end !== undefined) {
    return "active";
  }
  return "ongoing";
}

export function getHoursAndMinutesRemaining(
  targetSec: number,
  nowSec: number = Math.floor(Date.now() / 1000),
): { hours: number; minutes: number } {
  const totalMinutes = Math.max(0, Math.ceil((targetSec - nowSec) / 60));
  return {
    hours: Math.floor(totalMinutes / 60),
    minutes: totalMinutes % 60,
  };
}

/**
 * Formats a relative time delta (past or future) using Intl.RelativeTimeFormat.
 */
export function formatRelativeTime(
  targetSec: number,
  locale: string,
  nowSec: number = Math.floor(Date.now() / 1000),
): string {
  const diffSec = targetSec - nowSec;
  const absSec = Math.abs(diffSec);
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

  if (absSec < 60) {
    return formatter.format(Math.trunc(diffSec), "second");
  }
  if (absSec < 3600) {
    return formatter.format(Math.trunc(diffSec / 60), "minute");
  }
  if (absSec < 86400) {
    return formatter.format(Math.trunc(diffSec / 3600), "hour");
  }
  if (absSec < 86400 * 30) {
    return formatter.format(Math.trunc(diffSec / 86400), "day");
  }
  return formatter.format(Math.trunc(diffSec / (86400 * 30)), "month");
}

export function formatLocalizedDateTime(timestampSec: number, locale: string): string {
  return new Date(timestampSec * 1000).toLocaleString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

export function formatLocalizedDate(timestampSec: number, locale: string): string {
  return new Date(timestampSec * 1000).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export type TimeOfDayPeriod = "morning" | "afternoon" | "evening" | "lateNight";

/**
 * Maps the user's local hour to a friendly time-of-day greeting bucket.
 */
export function getTimeOfDayPeriod(date: Date = new Date()): TimeOfDayPeriod {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "lateNight";
}

const EORZEA_TIME_MULTIPLIER = 3600 / 175;

export interface EorzeaTime {
  hours: number;
  minutes: number;
  formatted: string;
}

/**
 * Computes current Eorzea Time (ET), where 1 Eorzean day equals 70 Earth minutes.
 */
export function getEorzeaTime(nowMs: number = Date.now()): EorzeaTime {
  const eorzeaDate = new Date(Math.floor(nowMs * EORZEA_TIME_MULTIPLIER));
  const hours = eorzeaDate.getUTCHours();
  const minutes = eorzeaDate.getUTCMinutes();
  return {
    hours,
    minutes,
    formatted: `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`,
  };
}
