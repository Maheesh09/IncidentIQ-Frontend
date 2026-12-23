import { FirebaseError } from "firebase/app";
import { describe, expect, it } from "vitest";

import { getAuthErrorMessage } from "../auth-errors";

const messageFor = (code: string) => getAuthErrorMessage(new FirebaseError(code, code));
const GENERIC_MESSAGE = messageFor("auth/some-new-code");

describe("getAuthErrorMessage", () => {
  it.each([
    "auth/invalid-credential",
    "auth/email-already-in-use",
    "auth/weak-password",
    "auth/invalid-email",
    "auth/too-many-requests",
    "auth/network-request-failed",
  ])("has its own sentence for %s", (code) => {
    expect(messageFor(code)).not.toBe(GENERIC_MESSAGE);
    expect(messageFor(code)).not.toContain("auth/");
  });

  it("does not reveal whether an email is registered", () => {
    expect(messageFor("auth/user-not-found")).toBe(messageFor("auth/wrong-password"));
  });

  it.each(["auth/popup-closed-by-user", "auth/cancelled-popup-request"])("ignores %s", (code) => {
    expect(messageFor(code)).toBeNull();
  });

  it("hides unknown codes and unexpected errors behind a generic sentence", () => {
    expect(GENERIC_MESSAGE).not.toContain("auth/");
    expect(getAuthErrorMessage(new TypeError("x is undefined"))).toBe(GENERIC_MESSAGE);
  });
});
