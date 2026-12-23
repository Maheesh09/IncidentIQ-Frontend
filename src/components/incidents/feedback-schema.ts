import { z } from "zod";

import type { HypothesisFeedback } from "@/lib/api-models";

/** Radio value for "the analysis did not find the cause". Others are hypothesis ranks. */
export const NONE_OF_THESE = "none";

const TOP_RANK = 1;

export const feedbackSchema = z
  .object({
    choice: z.string().min(1, "Choose an answer."),
    actualCause: z.string().trim().max(2000, "Use at most 2000 characters."),
  })
  .refine(({ choice, actualCause }) => choice !== NONE_OF_THESE || actualCause !== "", {
    path: ["actualCause"],
    message: "Tell us the real cause.",
  });

export type FeedbackValues = z.infer<typeof feedbackSchema>;

/** The backend stores a verdict on one hypothesis, so "none" rejects the top one. */
export function toFeedback({ choice, actualCause }: FeedbackValues): HypothesisFeedback {
  return choice === NONE_OF_THESE
    ? { hypothesis_rank: TOP_RANK, verdict: "rejected", actual_cause: actualCause }
    : { hypothesis_rank: Number(choice), verdict: "confirmed", actual_cause: null };
}
