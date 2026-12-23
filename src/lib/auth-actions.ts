import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  type Auth,
} from "firebase/auth";

import { hasAuthCode } from "./auth-errors";
import { getFirebaseAuth } from "./firebase";

function requireAuth(): Auth {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error("Firebase Auth is only available in the browser");
  return auth;
}

export async function signInWithEmail(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(requireAuth(), email, password);
}

export async function signInWithGoogle(): Promise<void> {
  const auth = requireAuth();
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    if (!hasAuthCode(error, "auth/popup-blocked")) throw error;
    await signInWithRedirect(auth, provider);
  }
}

export async function signUpWithEmail(email: string, password: string): Promise<void> {
  const { user } = await createUserWithEmailAndPassword(requireAuth(), email, password);
  await sendEmailVerification(user);
}

/**
 * Resolves whether or not the account exists, so the page cannot be used to
 * find out which emails are registered. Only a network failure is reported.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(requireAuth(), email);
  } catch (error) {
    if (hasAuthCode(error, "auth/network-request-failed")) throw error;
    console.warn("Password reset request was not accepted");
  }
}

export async function resendVerificationEmail(): Promise<void> {
  const { currentUser } = requireAuth();
  if (currentUser) await sendEmailVerification(currentUser);
}

/**
 * Picks up a verification done in another tab. The backend reads the verified
 * flag from the token, so a new token is needed as well as the new profile.
 */
export async function refreshEmailVerification(): Promise<void> {
  const { currentUser } = requireAuth();
  if (!currentUser) return;
  // The token first: reload() already updates the page, and from then on the
  // backend must see a token that says the address is verified.
  await currentUser.getIdToken(true);
  await currentUser.reload();
}
