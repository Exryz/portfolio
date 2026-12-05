import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ListeningRoom } from "@/components/room/ListeningRoom";
import { CASE_STUDIES } from "@/data/case-studies";
import { LISTENING } from "@/data/listening";
import { PROJECTS } from "@/data/portfolio";

const replaceMock = vi.fn();
let currentSearch = "";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
  useSearchParams: () => new URLSearchParams(currentSearch),
}));

vi.mock("next/image", () => ({
  default: ({ alt = "", ...props }: ComponentProps<"img"> & { fill?: boolean; priority?: boolean }) => {
    const { fill: _fill, priority: _priority, ...imgProps } = props;
    return <img alt={alt} {...imgProps} />;
  },
}));

beforeAll(() => {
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

beforeEach(() => {
  replaceMock.mockClear();
  currentSearch = "";
});

describe("RecordShelf & ListeningRoom interactions", () => {
  it("clicking a spine sets aria-pressed, updates wall heading, and updates URL query", () => {
    render(<ListeningRoom projects={PROJECTS} caseStudies={CASE_STUDIES} />);

    const shelf = screen.getByRole("region", { name: /Record shelf/i });
    const helpdeskSpine = within(shelf).getByRole("button", { name: /helpdesk-agent/i });
    const docextractSpine = within(shelf).getByRole("button", { name: /docextract/i });

    expect(helpdeskSpine).toHaveAttribute("aria-pressed", "true");
    expect(docextractSpine).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(docextractSpine);

    expect(docextractSpine).toHaveAttribute("aria-pressed", "true");
    expect(helpdeskSpine).toHaveAttribute("aria-pressed", "false");
    expect(screen.getAllByRole("heading", { name: "docextract" }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Now playing: docextract/i)).toBeInTheDocument();
    expect(replaceMock).toHaveBeenCalledWith("/?record=docextract", { scroll: false });
  });

  it("marks decorative test-pressing spines aria-hidden and keeps them unfocusable", () => {
    render(<ListeningRoom projects={PROJECTS} caseStudies={CASE_STUDIES} />);

    const shelf = screen.getByRole("region", { name: /Record shelf/i });
    const shelfButtons = within(shelf).getAllByRole("button");
    expect(shelfButtons).toHaveLength(2);

    const decorativeSpines = shelf.querySelectorAll('[aria-hidden="true"]');
    expect(decorativeSpines.length).toBeGreaterThanOrEqual(6);
  });

  it("preselects the mounted record from ?record=docextract", () => {
    currentSearch = "record=docextract";
    render(<ListeningRoom projects={PROJECTS} caseStudies={CASE_STUDIES} />);

    const shelf = screen.getByRole("region", { name: /Record shelf/i });
    const docextractSpine = within(shelf).getByRole("button", { name: /docextract/i });
    expect(docextractSpine).toHaveAttribute("aria-pressed", "true");

    const wall = screen.getByRole("region", { name: /Mounted project record/i });
    const links = within(wall).getAllByRole("link").map((el) => el.getAttribute("href"));
    expect(links).toContain("/projects/docextract");
    expect(links).toContain("/sandboxes/docextract");
  });

  it("keeps optional listening slot empty until music selection is added", () => {
    expect(LISTENING).toEqual([]);
  });
});
