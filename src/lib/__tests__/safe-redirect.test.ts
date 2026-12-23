import { describe, expect, it } from "vitest";

import { parseRedirectSearch, toSafeRedirect } from "../safe-redirect";

describe("toSafeRedirect", () => {
  it.each(["/", "/incidents", "/incidents/INC-1", "/incidents?status=failed#top"])(
    "allows %s",
    (path) => {
      expect(toSafeRedirect(path)).toBe(path);
    },
  );

  it.each([
    "//evil.com",
    "https://evil.com",
    "javascript:alert(1)",
    "/\\evil.com",
    "\\\\evil.com",
    "/\t/evil.com",
    "/\n/evil.com",
    " //evil.com",
    "incidents",
    "",
  ])("rejects %j", (value) => {
    expect(toSafeRedirect(value)).toBeNull();
  });

  it.each([undefined, null, 1, ["/incidents"], {}])("rejects the non-string %j", (value) => {
    expect(toSafeRedirect(value)).toBeNull();
  });

  it.each(["/login", "/signup?redirect=/incidents", "/forgot-password"])(
    "rejects %s, which would loop",
    (path) => {
      expect(toSafeRedirect(path)).toBeNull();
    },
  );
});

describe("parseRedirectSearch", () => {
  it("overwrites an unsafe value, because the router merges the result over the raw query", () => {
    const search = { redirect: "https://evil.com" };

    expect({ ...search, ...parseRedirectSearch(search) }).toEqual({ redirect: undefined });
  });
});
