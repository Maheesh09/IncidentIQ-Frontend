import { describe, expect, it } from "vitest";

import { fillProjectId, gcpConnectionSchema } from "./gcp-schema";

const isValid = (projectId: string) =>
  gcpConnectionSchema.safeParse({ projectId, logFilter: "" }).success;

describe("project ID", () => {
  it.each(["acme-prod", "a12345", `a${"b".repeat(29)}`])("accepts %s", (projectId) => {
    expect(isValid(projectId)).toBe(true);
  });

  it.each(["", "acme", "Acme-prod", "1acme-prod", "acme-prod-", `a${"b".repeat(30)}`, "acme prod"])(
    "rejects %j",
    (projectId) => {
      expect(isValid(projectId)).toBe(false);
    },
  );
});

describe("fillProjectId", () => {
  const snippet = 'grant <PROJECT_ID> --member="x" # <PROJECT_ID>';

  it("replaces every placeholder", () => {
    expect(fillProjectId(snippet, " acme-prod ")).toBe('grant acme-prod --member="x" # acme-prod');
  });

  it.each(["", "acme-prod; rm -rf ~", "$(whoami)", "acme-prod\nrm"])(
    "never puts %j into a shell command",
    (projectId) => {
      expect(fillProjectId(snippet, projectId)).toBe(snippet);
    },
  );
});
