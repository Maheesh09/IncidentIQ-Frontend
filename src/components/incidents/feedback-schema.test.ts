import { describe, expect, it } from "vitest";

import { feedbackSchema, NONE_OF_THESE, toFeedback } from "./feedback-schema";

describe("feedbackSchema", () => {
  it.each([
    { choice: "", actualCause: "" },
    { choice: NONE_OF_THESE, actualCause: "   " },
  ])("rejects %j", (values) => {
    expect(feedbackSchema.safeParse(values).success).toBe(false);
  });

  it("does not ask for a cause when a hypothesis was right", () => {
    expect(feedbackSchema.safeParse({ choice: "2", actualCause: "" }).success).toBe(true);
  });
});

describe("toFeedback", () => {
  it("confirms the chosen hypothesis and ignores a cause typed earlier", () => {
    expect(toFeedback({ choice: "2", actualCause: "typed before" })).toEqual({
      hypothesis_rank: 2,
      verdict: "confirmed",
      actual_cause: null,
    });
  });

  it("rejects the top hypothesis with the real cause", () => {
    expect(toFeedback({ choice: NONE_OF_THESE, actualCause: "Expired certificate" })).toEqual({
      hypothesis_rank: 1,
      verdict: "rejected",
      actual_cause: "Expired certificate",
    });
  });
});
