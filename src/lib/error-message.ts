import { ApiError } from "./api";

const FALLBACK_MESSAGE = "We could not reach IncidentIQ. Check your connection and try again.";

/** Only ApiError messages are written for users; anything else could leak internals. */
export function getErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : FALLBACK_MESSAGE;
}
