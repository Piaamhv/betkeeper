/**
 * Convert an ISO timestamp or YYYY-MM-DD date into the local datetime
 * string eve dynamic schedules expect: YYYY-MM-DDTHH:mm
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

export function toIsoReviewAt(reviewAt: string): string {
  const at = toScheduleAt(reviewAt);
  if (reviewAt.includes("Z") || /[+-]\d{2}:\d{2}$/.test(reviewAt)) {
    return new Date(reviewAt).toISOString();
  }
  const guess = new Date(`${at}:00`);
  if (Number.isNaN(guess.getTime())) {
    return new Date().toISOString();
  }
  return guess.toISOString();
}

export function scheduleDisplayName(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return slug.length > 0 ? `review-${slug}` : "review-bet";
}
