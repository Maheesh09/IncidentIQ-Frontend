import { FirebaseError } from "firebase/app";

const GENERIC_MESSAGE = "Something went wrong. Please try again.";

// One message for every credential failure, so it never reveals whether an email
// is registered. The last two codes appear when email enumeration protection is off.
const BAD_CREDENTIALS_MESSAGE = "The email or password is incorrect.";

const MESSAGES: Readonly<Record<string, string>> = {
  "auth/invalid-credential": BAD_CREDENTIALS_MESSAGE,
  "auth/user-not-found": BAD_CREDENTIALS_MESSAGE,
  "auth/wrong-password": BAD_CREDENTIALS_MESSAGE,
  "auth/email-already-in-use": "An account with this email already exists. Sign in instead.",
  "auth/weak-password": "Choose a stronger password.",
  "auth/password-does-not-meet-requirements": "Choose a stronger password.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "auth/network-request-failed": "We could not reach the sign-in service. Check your connection.",
  "auth/user-disabled": "This account has been disabled. Contact your administrator.",
  "auth/account-exists-with-different-credential":
    "This email already uses another sign-in method. Use that method instead.",
};

/** The user closed the Google window or opened a second one: not a failure. */
const IGNORED_CODES = new Set(["auth/popup-closed-by-user", "auth/cancelled-popup-request"]);

export function hasAuthCode(error: unknown, code: string): boolean {
  return error instanceof FirebaseError && error.code === code;
}

/** A sentence to show the user, or null when there is nothing to report. */
export function getAuthErrorMessage(error: unknown): string | null {
  if (!(error instanceof FirebaseError)) return GENERIC_MESSAGE;
  if (IGNORED_CODES.has(error.code)) return null;
  return MESSAGES[error.code] ?? GENERIC_MESSAGE;
}
