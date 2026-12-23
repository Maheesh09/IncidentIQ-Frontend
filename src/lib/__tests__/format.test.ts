import { describe, expect, it } from "vitest";

import { formatDuration } from "../format";

describe("formatDuration", () => {
  it.each([
    [0, "0s"],
    [59.9, "59s"],
    [60, "1m 0s"],
    [3725, "62m 5s"],
  ])("formats %d seconds as %s", (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });
});
