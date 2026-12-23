import { describe, expect, it } from "vitest";

import { parseGithubReturn } from "./github-return";

describe("parseGithubReturn", () => {
  it("ignores an ordinary visit", () => {
    expect(parseGithubReturn("", "")).toBeNull();
    expect(parseGithubReturn("?tab=logs", "#code=abc&installation_id=1&state=s")).toBeNull();
  });

  it("reads the proof from the fragment", () => {
    expect(parseGithubReturn("?github=confirm", "#code=abc&installation_id=42&state=s.t")).toEqual({
      status: "confirm",
      proof: { code: "abc", installation_id: 42, state: "s.t" },
    });
  });

  it.each([
    "",
    "#code=abc&state=s",
    "#installation_id=42&state=s",
    "#code=abc&installation_id=42",
    "#code=abc&installation_id=1.5&state=s",
    "#code=abc&installation_id=-1&state=s",
    "#code=abc&installation_id=x&state=s",
  ])("asks to connect again when the fragment is %j", (hash) => {
    expect(parseGithubReturn("?github=confirm", hash)).toMatchObject({ status: "error" });
  });

  it("explains a known reason and never shows an unknown one", () => {
    expect(parseGithubReturn("?github=error&reason=cancelled", "")).toEqual({
      status: "error",
      message: "The GitHub installation was cancelled.",
    });
    expect(parseGithubReturn("?github=error&reason=Call+555-0100", "")).toEqual({
      status: "error",
      message: "GitHub could not be connected. Please connect again.",
    });
  });
});
