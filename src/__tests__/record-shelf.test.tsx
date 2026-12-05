import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ListeningRoom } from "@/components/room/ListeningRoom";
import { CASE_STUDIES } from "@/data/case-studies";
import { LISTENING } from "@/data/listening";
import { EXPERIENCE, PROJECTS } from "@/data/portfolio";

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
    render(
      <ListeningRoom
        projects={PROJECTS}
        caseStudies={CASE_STUDIES}
        experiences={EXPERIENCE}
      />,
    );

    const shelf = screen.getByRole("region", { name: /Record shelf/i });
    const helpdeskSpine = within(shelf).getByRole("button", { name: /helpdesk-agent/i });
    const nuSpine = within(shelf).getByRole("button", { name: /NU Laguna \(EX-05\)/i });

    expect(helpdeskSpine).toHaveAttribute("aria-pressed", "true");
    expect(nuSpine).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(nuSpine);

    expect(nuSpine).toHaveAttribute("aria-pressed", "true");
    expect(helpdeskSpine).toHaveAttribute("aria-pressed", "false");
    expect(screen.getAllByRole("heading", { name: "NU Laguna" }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Now playing: NU Laguna/i)).toBeInTheDocument();
    expect(replaceMock).toHaveBeenCalledWith("/?record=nu-laguna", { scroll: false });
  });

  it("marks all 6 decorative test-pressing spines aria-hidden and keeps 5 real shelf buttons", () => {
    render(
      <ListeningRoom
        projects={PROJECTS}
        caseStudies={CASE_STUDIES}
        experiences={EXPERIENCE}
      />,
    );

    const shelf = screen.getByRole("region", { name: /Record shelf/i });
    const shelfButtons = within(shelf).getAllByRole("button");
    expect(shelfButtons).toHaveLength(5);

    const decorativeSpines = shelf.querySelectorAll('[aria-hidden="true"]');
    expect(decorativeSpines.length).toBeGreaterThanOrEqual(6);
  });

  it.each([
    { slug: "docextract", heading: "docextract", expectedHref: "/sandboxes/docextract" },
    { slug: "cgi-philippines", heading: "CGI Philippines", expectedHref: "/sandboxes/rag" },
    { slug: "msc-nu-laguna", heading: "MSC – NU Laguna", expectedHref: "https://github.com/Exryz" },
    { slug: "nu-laguna", heading: "NU Laguna", expectedHref: "#catalogue" },
  ])("preselects mounted record from ?record=$slug", ({ slug, heading, expectedHref }) => {
    currentSearch = `record=${slug}`;
    render(
      <ListeningRoom
        projects={PROJECTS}
        caseStudies={CASE_STUDIES}
        experiences={EXPERIENCE}
      />,
    );

    expect(screen.getAllByRole("heading", { name: heading }).length).toBeGreaterThanOrEqual(1);
    const wall = screen.getByRole("region", { name: /Mounted project record/i });
    const links = within(wall).getAllByRole("link").map((el) => el.getAttribute("href"));
    expect(links).toContain(expectedHref);
  });

  it("keeps optional listening slot empty until music selection is added", () => {
    expect(LISTENING).toEqual([]);
  });
});
