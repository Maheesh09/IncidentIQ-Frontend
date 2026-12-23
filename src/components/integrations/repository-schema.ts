import { z } from "zod";

// Same rule as UpdateOrganisationRequest in the backend. Empty clears the setting.
const REPOSITORY_URL_PATTERN = /^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/;

export const repositorySchema = z.object({
  url: z
    .string()
    .trim()
    .max(200, "Use at most 200 characters.")
    .refine((url) => url === "" || REPOSITORY_URL_PATTERN.test(url), {
      message: "Enter a repository address such as https://github.com/acme/checkout.",
    }),
});

export type RepositoryValues = z.infer<typeof repositorySchema>;
