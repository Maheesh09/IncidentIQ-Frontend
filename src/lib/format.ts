const DATE_TIME = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

/** Formats a backend ISO timestamp in the user's own locale and time zone. */
export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : DATE_TIME.format(date);
}

const PERCENT = new Intl.NumberFormat(undefined, { style: "percent" });

/** Formats a share between 0 and 1, such as a hypothesis confidence. */
export function formatPercent(share: number): string {
  return PERCENT.format(share);
}

/** Formats a number of seconds as "42s" or "3m 5s". */
export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
}
