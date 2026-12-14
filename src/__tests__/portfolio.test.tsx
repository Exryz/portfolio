import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import {
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  getExperienceById,
  getProjectById,
  getTotalAutomatedTests,
} from "@/data/portfolio";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("next/image", () => ({
  default: ({ alt = "", ...props }: ComponentProps<"img"> & { fill?: boolean; priority?: boolean }) => {
    const { fill: _fill, priority: _priority, ...imgProps } = props;
    return <img alt={alt} {...imgProps} />;
  },
}));

beforeAll(() => {
  Object.defineProperty(HTMLMediaElement.prototype, "play", {
    configurable: true,
    value: vi.fn().mockResolvedValue(undefined),
  });
  Object.defineProperty(HTMLMediaElement.prototype, "pause", {
    configurable: true,
    value: vi.fn(),
  });
  Object.defineProperty(window, "scrollTo", {
    configurable: true,
    writable: true,
    value: vi.fn(),
  });
  if (typeof window.matchMedia !== "function") {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  }
});

describe("portfolio domain model", () => {
  it("exposes Exeryze profile handle, flagship projects, and experience records", () => {
    expect(PROFILE.handle).toBe("Exeryze");
    expect(PROJECTS).toHaveLength(2);
    expect(EXPERIENCE).toHaveLength(3);
    expect(getExperienceById("nu-laguna")?.organization).toBe("National University Laguna");
    expect(getExperienceById("cgi-philippines")?.role).toBe("AI/ML Intern");
    expect(getExperienceById("msc-nu-laguna")?.role).toBe("AI/ML Lead");
  });

  it("exposes verified metrics for helpdesk-agent and docextract", () => {
    const helpdesk = getProjectById("helpdesk-agent");
    const docextract = getProjectById("docextract");

    expect(helpdesk).toBeDefined();
    expect(helpdesk?.testCount).toBe(89);
    expect(docextract).toBeDefined();
    expect(docextract?.testCount).toBe(46);
    expect(getTotalAutomatedTests()).toBe(135);
    expect(getProjectById("unknown")).toBeUndefined();
  });
});

describe("HomePage", () => {
  it("pairs About Me with the owner profile and keeps the GitHub shortcut", () => {
    render(<HomePage />);

    const trigger = screen.getByRole("button", { name: "About Me" });
    const panel = document.getElementById(trigger.getAttribute("popovertarget")!);
    expect(panel).toHaveAttribute("popover", "auto");
    expect(panel).toHaveTextContent(PROFILE.name);
    expect(panel).toHaveTextContent(PROFILE.role);
    expect(screen.getByRole("link", { name: "GitHub profile" })).toHaveAttribute("href", PROFILE.githubUrl);
    expect(screen.getByRole("button", { name: "Close About Me" })).toHaveAttribute("popovertargetaction", "hide");
  });

  it("locks the shelf drawer initially and reveals benchmark and experience liner notes when toggled", () => {
    render(<HomePage />);

    const shelf = screen.getByRole("region", { name: /Record shelf/i });
    expect(within(shelf).getByRole("button", { name: /helpdesk-agent/i })).toBeInTheDocument();
    expect(within(shelf).getByRole("button", { name: /docextract/i })).toBeInTheDocument();
    expect(within(shelf).getByRole("button", { name: /CGI Philippines/i })).toBeInTheDocument();
    expect(within(shelf).getByRole("button", { name: /MSC – NU Laguna/i })).toBeInTheDocument();
    expect(within(shelf).getByRole("button", { name: /NU Laguna \(EX-05\)/i })).toBeInTheDocument();

    const wall = screen.getByRole("region", { name: /Mounted project record/i });
    const wallLinks = within(wall)
      .getAllByRole("link")
      .map((el) => el.getAttribute("href"));
    expect(wallLinks).toContain("/projects/helpdesk-agent");
    expect(wallLinks).toContain("/sandboxes/rag");

    const drawer = document.getElementById("catalogue-drawer");
    expect(drawer).not.toBeNull();
    expect(drawer).toHaveAttribute("hidden");

    fireEvent.click(screen.getByRole("button", { name: /Shelf & liner notes/i }));
    expect(drawer).not.toHaveAttribute("hidden");

    const catalogue = document.getElementById("catalogue");
    expect(catalogue).not.toBeNull();
    if (catalogue) {
      expect(
        within(catalogue).getByText(/135 automated tests across RAG, MCP & Document AI/i),
      ).toBeInTheDocument();
      expect(within(catalogue).getAllByText("99.1%").length).toBeGreaterThanOrEqual(1);
      expect(within(catalogue).getAllByText("0.966").length).toBeGreaterThanOrEqual(1);
      expect(within(catalogue).getByText("CGI Philippines Inc.")).toBeInTheDocument();
      expect(
        within(catalogue).getByText("Microsoft Student Community – NU Laguna"),
      ).toBeInTheDocument();
      expect(within(catalogue).getByText("National University Laguna")).toBeInTheDocument();
      expect(
        within(catalogue).getByText(/Real-Time Exercise Form Assessment Using CNN-LSTM and MobileNetV2/i),
      ).toBeInTheDocument();
    }

    const links = screen.getAllByRole("link").map((el) => el.getAttribute("href"));
    expect(links).toContain("https://github.com/Exryz");
    expect(links).toContain("https://github.com/Exryz/helpdesk-agent");
    expect(links).toContain("https://github.com/Exryz/docextract");
    expect(links).toContain("/sandboxes/rag");
    expect(links).toContain("/sandboxes/docextract");
    expect(links).toContain("/projects/helpdesk-agent");
    expect(links).toContain("/projects/docextract");
  });
});
