const PLACEHOLDER_ORIGIN = "https://incidentiq.invalid";

// Sending a signed-in user back to one of these would loop.
const AUTH_PATHS = new Set(["/login", "/signup", "/forgot-password"]);

/**
 * Returns `value` as an in-app path without its fragment, or null if it could
 * leave the site.
 * Prevents open redirects such as /login?redirect=//evil.com.
 */
export function toSafeRedirect(value: unknown): string | null {
  if (typeof value !== "string" || !/^\/(?![/\\])/.test(value)) return null;
  if (!URL.canParse(value, PLACEHOLDER_ORIGIN)) return null;

  // The URL parser applies the same clean-up as a browser (it drops tabs and
  // newlines, for example), so compare origins on its result.
  const url = new URL(value, PLACEHOLDER_ORIGIN);
  if (url.origin !== PLACEHOLDER_ORIGIN || AUTH_PATHS.has(url.pathname)) return null;

  // The fragment can hold a one-time code from GitHub, which must not be kept.
  return url.pathname + url.search;
}

export type RedirectSearch = { redirect?: string | undefined };

/**
 * `validateSearch` for the auth routes. The router merges the result over the raw
 * query, so an unsafe value must be overwritten with undefined, not left out.
 */
export function parseRedirectSearch(search: Record<string, unknown>): RedirectSearch {
  return { redirect: toSafeRedirect(search["redirect"]) ?? undefined };
}
