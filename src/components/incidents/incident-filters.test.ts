import { describe, expect, it } from "vitest";

import { parseIncidentFilters } from "./incident-filters";

describe("parseIncidentFilters", () => {
  it("keeps known values", () => {
    expect(parseIncidentFilters({ status: "failed", triggered_by: "alert" })).toEqual({
      status: "failed",
      triggered_by: "alert",
    });
  });

  it.each([
    {},
    { status: "deleted", triggered_by: "cron" },
    { status: ["failed"], triggered_by: 1 },
    { status: "toString", triggered_by: null },
  ])("drops %j", (search) => {
    expect(parseIncidentFilters(search)).toEqual({ status: undefined, triggered_by: undefined });
  });
});
