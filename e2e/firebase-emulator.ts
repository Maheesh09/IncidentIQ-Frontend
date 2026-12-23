import type { BrowserContext } from "@playwright/test";

import { EMULATOR_URL, FIREBASE_PROJECT_ID } from "./settings";

const FIREBASE_APIS = /^https:\/\/(identitytoolkit|securetoken)\.googleapis\.com\//;

/**
 * Sends the app's Firebase requests to the emulator. Doing it here means the app
 * itself has no "use the emulator" switch that could end up in production.
 */
export async function useFirebaseEmulator(context: BrowserContext): Promise<void> {
  await context.route(FIREBASE_APIS, async (route) => {
    const url = route.request().url().replace("https://", `${EMULATOR_URL}/`);
    await route.fulfill({ response: await route.fetch({ url }) });
  });
}

type OobCode = { email: string; requestType: string; oobLink: string };

/** Opens the link in the verification email. The emulator keeps it instead of sending it. */
export async function verifyEmail(email: string): Promise<void> {
  const response = await fetch(
    `${EMULATOR_URL}/emulator/v1/projects/${FIREBASE_PROJECT_ID}/oobCodes`,
  );
  const { oobCodes } = (await response.json()) as { oobCodes: OobCode[] };
  const code = oobCodes.findLast(
    (candidate) => candidate.email === email && candidate.requestType === "VERIFY_EMAIL",
  );
  if (!code) throw new Error(`The emulator has no verification email for ${email}`);

  const verification = await fetch(code.oobLink);
  if (!verification.ok) throw new Error(`Verification failed: HTTP ${verification.status}`);
}
