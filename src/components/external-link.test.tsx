import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ExternalLink } from "./external-link";

afterEach(cleanup);

describe("ExternalLink", () => {
  it("links to an https address without giving it access to this page", () => {
    render(<ExternalLink href="https://github.com/acme/checkout">Repository</ExternalLink>);

    const link = screen.getByRole("link", { name: "Repository" });
    expect(link.getAttribute("href")).toBe("https://github.com/acme/checkout");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it.each(["javascript:alert(1)", "data:text/html,x", "http://github.com", "/incidents", ""])(
    "shows %j as text",
    (href) => {
      render(<ExternalLink href={href}>Repository</ExternalLink>);

      expect(screen.queryByRole("link")).toBeNull();
      expect(screen.getByText("Repository")).toBeTruthy();
    },
  );
});
