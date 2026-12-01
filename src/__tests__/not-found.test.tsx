import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NotFound from "@/app/not-found";

describe("NotFound page", () => {
  it("renders custom 404 copy and recovery routes", () => {
    render(<NotFound />);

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
