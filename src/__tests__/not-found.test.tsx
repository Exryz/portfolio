import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NotFound from "@/app/not-found";

const FORBIDDEN_STRINGS = [
  "datinguinoo",
  "paul andrei",
  "batangas",
  "datinguinoopaulg",
  "+63",
  "cgi",
  "laguna",
  "national university",
  "microsoft student",
  "formcheck",
] as const;

describe("NotFound page", () => {
  it("renders custom 404 copy, recovery routes, and zero excluded copy", () => {
    const { container } = render(<NotFound />);
    const renderedText = (container.textContent ?? "").toLowerCase();

    for (const term of FORBIDDEN_STRINGS) {
      expect(renderedText).not.toContain(term);
    }

    expect(screen.getByText(/HTTP 404 \/\/ route_not_found/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /This route isn't in the index\./i }),
    ).toBeInTheDocument();

    const hrefs = screen.getAllByRole("link").map((el) => el.getAttribute("href"));
    expect(hrefs).toContain("/");
    expect(hrefs).toContain("/sandboxes/rag");
    expect(hrefs).toContain("/sandboxes/docextract");
    expect(hrefs).toContain("/projects/helpdesk-agent");
    expect(hrefs).toContain("/projects/docextract");
  });
});
