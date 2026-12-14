import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { GlobalNowPlayingDock } from "@/components/room/GlobalNowPlayingDock";
import { ListeningRoom } from "@/components/room/ListeningRoom";
import { RoomAudioProvider } from "@/components/room/RoomAudioProvider";
import { SandboxNowPlayingStrip } from "@/components/room/SandboxNowPlayingStrip";
import { CASE_STUDIES } from "@/data/case-studies";
import { LISTENING } from "@/data/listening";
import { EXPERIENCE, PROJECTS } from "@/data/portfolio";

let currentSearch = "";
let currentPathname = "/";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(currentSearch),
  usePathname: () => currentPathname,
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

beforeEach(() => {
  currentSearch = "";
  currentPathname = "/";
  window.history.replaceState(null, "", "/");
});

describe("RecordShelf & ListeningRoom interactions", () => {
  it("clicking spines updates aria-pressed, wall heading, and URL query cleanly in sequence", () => {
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
    const cgiSpine = within(shelf).getByRole("button", { name: /CGI Philippines/i });

    expect(helpdeskSpine).toHaveAttribute("aria-pressed", "true");
    expect(nuSpine).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(nuSpine);

    expect(nuSpine).toHaveAttribute("aria-pressed", "true");
    expect(helpdeskSpine).toHaveAttribute("aria-pressed", "false");
    expect(screen.getAllByRole("heading", { name: "NU Laguna" }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Now playing: NU Laguna/i)).toBeInTheDocument();
    expect(window.location.search).toBe("?record=nu-laguna");

    fireEvent.click(cgiSpine);

    expect(cgiSpine).toHaveAttribute("aria-pressed", "true");
    expect(nuSpine).toHaveAttribute("aria-pressed", "false");
    expect(screen.getAllByRole("heading", { name: "CGI Philippines" }).length).toBeGreaterThanOrEqual(1);
    expect(window.location.search).toBe("?record=cgi-philippines");
  });

  it("keeps the shelf catalogue drawer locked by default until toggled open", () => {
    render(
      <ListeningRoom
        projects={PROJECTS}
        caseStudies={CASE_STUDIES}
        experiences={EXPERIENCE}
      >
        <section id="catalogue">
          <h2>Catalogue</h2>
        </section>
      </ListeningRoom>,
    );

    const drawer = document.getElementById("catalogue-drawer");
    expect(drawer).not.toBeNull();
    expect(drawer).toHaveAttribute("hidden");

    const toggleButton = screen.getByRole("button", { name: /Shelf & liner notes/i });
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(toggleButton);

    expect(drawer).not.toHaveAttribute("hidden");
    expect(
      screen.getByRole("button", { name: /Hide shelf/i }),
    ).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(screen.getByRole("button", { name: /^Wall$/i }));

    expect(drawer).toHaveAttribute("hidden");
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

  it("populates all 5 paired listening albums and renders corner cover + full-album controls", () => {
    expect(LISTENING).toHaveLength(5);
    expect(LISTENING.map((a) => [a.recordSlug, a.tracks.length])).toEqual([
      ["helpdesk-agent", 10],
      ["docextract", 25],
      ["cgi-philippines", 30],
      ["msc-nu-laguna", 4],
      ["nu-laguna", 70],
    ]);

    render(
      <ListeningRoom
        projects={PROJECTS}
        caseStudies={CASE_STUDIES}
        experiences={EXPERIENCE}
      />,
    );

    const wall = screen.getByRole("region", { name: /Mounted project record/i });
    expect(
      within(wall).getByRole("button", {
        name: /Play Being Funny in a Foreign Language by The 1975/i,
      }),
    ).toBeInTheDocument();

    const nowPlaying = screen.getByRole("complementary", { name: /Now playing/i });
    expect(
      within(nowPlaying).getByText(/01\/10 · The 1975 — The 1975/i),
    ).toBeInTheDocument();

    fireEvent.click(within(nowPlaying).getByRole("button", { name: /^Next song$/i }));
    expect(
      within(nowPlaying).getByText(/02\/10 · Happiness — The 1975/i),
    ).toBeInTheDocument();

    const tracklistToggle = within(nowPlaying).getByRole("button", {
      name: /Toggle album tracklist/i,
    });
    expect(tracklistToggle).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(tracklistToggle);
    expect(tracklistToggle).toHaveAttribute("aria-expanded", "true");

    const aboutYouTrack = within(nowPlaying).getByRole("button", {
      name: /09\s*About You/i,
    });
    fireEvent.click(aboutYouTrack);
    expect(
      within(nowPlaying).getByText(/09\/10 · About You — The 1975/i),
    ).toBeInTheDocument();
  });

  it("parks the tonearm needle with welcome modal on first launch and wires 25% default volume slider", async () => {
    render(
      <ListeningRoom
        projects={PROJECTS}
        caseStudies={CASE_STUDIES}
        experiences={EXPERIENCE}
      />,
    );

    // First-launch welcome block & parked needle
    const welcome = screen.getByRole("region", { name: /Listening room welcome/i });
    expect(welcome).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Drop tonearm needle/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Lift tonearm needle/i })).not.toBeInTheDocument();

    // Default 25% volume slider & mute/restore behavior
    const volumeSlider = screen.getByRole("slider", { name: /^Music volume$/i }) as HTMLInputElement;
    expect(volumeSlider.value).toBe("25");

    fireEvent.change(volumeSlider, { target: { value: "60" } });
    expect(volumeSlider.value).toBe("60");

    fireEvent.click(screen.getByRole("button", { name: /^Mute music$/i }));
    expect(volumeSlider.value).toBe("0");

    fireEvent.click(screen.getByRole("button", { name: /^Unmute music$/i }));
    expect(volumeSlider.value).toBe("60");

    // Browse quietly dismisses welcome while keeping needle parked
    fireEvent.click(within(welcome).getByRole("button", { name: /Browse quietly/i }));
    await waitFor(() => {
      expect(screen.queryByRole("region", { name: /Listening room welcome/i })).not.toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: /Drop tonearm needle/i })).toBeInTheDocument();

    // Dropping the needle starts spinning and sets Lift tonearm needle
    fireEvent.click(screen.getByRole("button", { name: /Drop tonearm needle/i }));
    expect(screen.getByRole("button", { name: /Lift tonearm needle/i })).toBeInTheDocument();
  });

  it("assigns verified playable YouTube video IDs to Frieren tracks and persists playback across routes", async () => {
    const nuAlbum = LISTENING.find((a) => a.recordSlug === "nu-laguna");
    expect(nuAlbum).toBeDefined();
    expect(nuAlbum?.youtubePlaylistIds).toEqual([]);
    expect(nuAlbum?.tracks[0]?.youtubeVideoId).toBe("wJ8onQryXRY");
    expect(nuAlbum?.tracks[3]?.youtubeVideoId).toBe("FrZNk-eG0mM");

    const ui = render(
      <RoomAudioProvider>
        <ListeningRoom
          projects={PROJECTS}
          caseStudies={CASE_STUDIES}
          experiences={EXPERIENCE}
        />
        <GlobalNowPlayingDock />
      </RoomAudioProvider>,
    );

    // Dock is hidden while on "/"
    expect(
      screen.queryByRole("complementary", { name: /Persistent music player/i }),
    ).not.toBeInTheDocument();

    const welcome = screen.getByRole("region", { name: /Listening room welcome/i });
    fireEvent.click(within(welcome).getByRole("button", { name: /Drop the needle/i }));

    await waitFor(() => {
      expect(screen.queryByRole("region", { name: /Listening room welcome/i })).not.toBeInTheDocument();
    });

    const shelf = screen.getByRole("region", { name: /Record shelf/i });
    fireEvent.click(within(shelf).getByRole("button", { name: /NU Laguna \(EX-05\)/i }));
    expect(screen.getByText(/Now playing: NU Laguna/i)).toBeInTheDocument();

    // Navigate to /sandboxes/rag while keeping RoomAudioProvider mounted
    currentPathname = "/sandboxes/rag";
    ui.rerender(
      <RoomAudioProvider>
        <SandboxNowPlayingStrip
          slug="helpdesk-agent"
          name="helpdesk-agent"
          catalogNo="EX-01"
        />
        <GlobalNowPlayingDock />
      </RoomAudioProvider>,
    );

    const dock = screen.getByRole("complementary", { name: /Persistent music player/i });
    expect(dock).toBeInTheDocument();
    expect(within(dock).getByText(/NU Laguna · Frieren OST/i)).toBeInTheDocument();
    expect(within(dock).getByText(/01\/70 · Journey of a Lifetime/i)).toBeInTheDocument();
    expect(within(dock).getByRole("button", { name: /^Pause music$/i })).toBeInTheDocument();
    expect(
      (within(dock).getByRole("slider", { name: /^Music volume$/i }) as HTMLInputElement).value,
    ).toBe("25");
    expect(screen.getByRole("link", { name: /Back to the wall/i })).toHaveAttribute(
      "href",
      "/?record=nu-laguna",
    );

    // Return to "/" and confirm welcome modal stays dismissed and Frieren stays active
    currentPathname = "/";
    currentSearch = "record=nu-laguna";
    ui.rerender(
      <RoomAudioProvider>
        <ListeningRoom
          projects={PROJECTS}
          caseStudies={CASE_STUDIES}
          experiences={EXPERIENCE}
        />
        <GlobalNowPlayingDock />
      </RoomAudioProvider>,
    );

    expect(screen.queryByRole("region", { name: /Listening room welcome/i })).not.toBeInTheDocument();
    expect(screen.getByText(/Now playing: NU Laguna/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Lift tonearm needle/i })).toBeInTheDocument();
  });
});
