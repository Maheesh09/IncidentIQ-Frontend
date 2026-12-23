import { z } from "zod";

// Same rules as GcpProjectId and LogFilter in the backend.
const PROJECT_ID_PATTERN = /^[a-z][a-z0-9-]{4,28}[a-z0-9]$/;
const PROJECT_ID_PLACEHOLDER = "<PROJECT_ID>";

export const gcpConnectionSchema = z.object({
  projectId: z
    .string()
    .trim()
    .regex(
      PROJECT_ID_PATTERN,
      "Enter the project ID: 6 to 30 lowercase letters, digits or hyphens, starting with a letter.",
    ),
  logFilter: z.string().trim().max(2000, "Use at most 2000 characters."),
});

export type GcpConnectionValues = z.infer<typeof gcpConnectionSchema>;

/**
 * Puts the project ID into a snippet from the backend. Users paste the result
 * into a shell, so anything that is not a valid ID leaves the placeholder.
 */
export function fillProjectId(snippet: string, projectId: string): string {
  const trimmed = projectId.trim();
  return PROJECT_ID_PATTERN.test(trimmed)
    ? snippet.replaceAll(PROJECT_ID_PLACEHOLDER, trimmed)
    : snippet;
}
