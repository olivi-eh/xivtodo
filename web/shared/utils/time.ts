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
