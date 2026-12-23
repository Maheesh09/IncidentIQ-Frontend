import { describe, expect, it } from "vitest";

import { repositorySchema } from "./repository-schema";

const isValid = (url: string) => repositorySchema.safeParse({ url }).success;

describe("repositorySchema", () => {
  it.each(["", "https://github.com/acme/checkout", " https://github.com/acme/my.repo_1 "])(
    "accepts %j",
    (url) => {
      expect(isValid(url)).toBe(true);
    },
  );

  it.each([
    "http://github.com/acme/checkout",
    "https://github.com/acme",
    "https://github.com/acme/checkout/tree/main",
    "https://github.com.evil.com/acme/checkout",
    "https://evil.com/acme/checkout",
    "javascript:alert(1)",
  ])("rejects %s", (url) => {
    expect(isValid(url)).toBe(false);
  });
});
