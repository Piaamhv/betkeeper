/**
 * Convert a date or datetime into the local string eve dynamic schedules
 * expect (YYYY-MM-DDTHH:mm), and into a comparable UTC ISO timestamp.
 */

export function toScheduleAt(reviewAt: string, fallbackHour = 9): string {
  const trimmed = reviewAt.trim();
  const dateOnly = /^(\d{4}-\d{2}-\d{2})$/.exec(trimmed);
  if (dateOnly) {
    return `${dateOnly[1]}T${String(fallbackHour).padStart(2, "0")}:00`;
  }
  const dateTime = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/.exec(trimmed);
  if (dateTime) {
    return dateTime[1];
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(
      `reviewAt must be YYYY-MM-DD, YYYY-MM-DDTHH:mm, or an ISO timestamp. Got: ${reviewAt}`,
    );
  }
  const year = parsed.getUTCFullYear();
  const month = String(parsed.getUTCMonth() + 1).padStart(2, "0");
  const day = String(parsed.getUTCDate()).padStart(2, "0");
  const hour = String(parsed.getUTCHours()).padStart(2, "0");
  const minute = String(parsed.getUTCMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

/**
 * Interpret a wall-clock local datetime in `timeZone` and return the UTC instant.
 * Used so date-only reviews at 09:00 Europe/Berlin are stored as 08:00Z in winter
 * and 07:00Z in summer, matching the scheduled fire time.
 */
export function zonedLocalToUtc(local: string, timeZone: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local);
  if (!match) {
    throw new Error(`Expected YYYY-MM-DDTHH:mm, got ${local}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const wantedAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0);

  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  const wallAsUtc = (instant: number): number => {
    const parts = Object.fromEntries(
      formatter.formatToParts(new Date(instant)).map((part) => [part.type, part.value]),
    );
    return Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute),
      Number(parts.second),
    );
  };

  let instant = wantedAsUtc - (wallAsUtc(wantedAsUtc) - wantedAsUtc);
  instant = instant - (wallAsUtc(instant) - wantedAsUtc);
  return new Date(instant);
}

export function toIsoReviewAt(reviewAt: string, timeZone = "Europe/Berlin"): string {
  const trimmed = reviewAt.trim();
  if (trimmed.includes("Z") || /[+-]\d{2}:\d{2}$/.test(trimmed)) {
    return new Date(trimmed).toISOString();
  }
  return zonedLocalToUtc(toScheduleAt(trimmed), timeZone).toISOString();
}

export function scheduleDisplayName(title: string, betId: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 24);
  const idPart = betId.replace(/^bet_/, "").slice(0, 16);
  const base = slug.length > 0 ? slug : "bet";
  return `review-${base}-${idPart}`;
}
