"use client";

import { useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { MotionConfig, useReducedMotion } from "motion/react";
import type { CaseStudy } from "@/data/case-studies";
import { getListeningAlbum } from "@/data/listening";
import { EXPERIENCE, type ExperienceEntry, type PortfolioProject } from "@/data/portfolio";
import { buildWallRecords, type RecordSlug } from "@/data/records";
import { NowPlaying } from "./NowPlaying";
import { RecordShelf } from "./RecordShelf";
import { RoomAudioProvider, useOptionalRoomAudio, useRoomAudio } from "./RoomAudioProvider";
import { RoomBackdrop } from "./RoomBackdrop";
import { TopBar, type RoomTheme } from "./TopBar";
import { WallStage } from "./WallStage";
import { WelcomeModal } from "./WelcomeModal";

interface ListeningRoomProps {
  projects: readonly PortfolioProject[];
  caseStudies: readonly CaseStudy[];
  experiences?: readonly ExperienceEntry[];
  children?: ReactNode;
}

function isValidSlug(
  value: string | null,
  validSlugs: readonly RecordSlug[],
): value is RecordSlug {
  return value !== null && (validSlugs as readonly string[]).includes(value);
}

function ListeningRoomInner({
  projects,
  caseStudies,
  experiences = EXPERIENCE,
  children,
}: ListeningRoomProps) {
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const room = useRoomAudio();

  const records = useMemo(
    () => buildWallRecords(projects, caseStudies, experiences),
    [projects, caseStudies, experiences],
  );
  const validSlugs = useMemo(() => records.map((r) => r.slug), [records]);
  const fallbackSlug: RecordSlug = validSlugs[0] ?? "helpdesk-agent";

  const paramSlug = searchParams?.get("record") ?? null;

  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [theme, setTheme] = useState<RoomTheme>("day");
  const [activeSection, setActiveSection] = useState<"wall" | "shelf">("wall");
  const [isShelfOpen, setIsShelfOpen] = useState(false);

  const didInitSlugRef = useRef(false);
  const lastSyncedParamRef = useRef<string | null>(paramSlug);
  const closeTimerRef = useRef<number | null>(null);
  const rafOneRef = useRef<number | null>(null);
  const rafTwoRef = useRef<number | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const clearOpenFrames = useCallback(() => {
    if (typeof window === "undefined") return;
    if (rafOneRef.current !== null) {
      window.cancelAnimationFrame(rafOneRef.current);
      rafOneRef.current = null;
    }
    if (rafTwoRef.current !== null) {
      window.cancelAnimationFrame(rafTwoRef.current);
      rafTwoRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearCloseTimer();
      clearOpenFrames();
    };
  }, [clearCloseTimer, clearOpenFrames]);

  useEffect(() => {
    if (!didInitSlugRef.current) {
      didInitSlugRef.current = true;
      lastSyncedParamRef.current = paramSlug;
      if (isValidSlug(paramSlug, validSlugs)) {
        room.syncRecordFromUrl(paramSlug);
      }
      return;
    }
    if (paramSlug === lastSyncedParamRef.current) return;
    lastSyncedParamRef.current = paramSlug;
    if (isValidSlug(paramSlug, validSlugs)) {
      room.syncRecordFromUrl(paramSlug);
      setActiveTrackIndex(0);
    }
  }, [paramSlug, room, validSlugs]);

  useEffect(() => {
    const onPopState = () => {
      const nextParam = new URLSearchParams(window.location.search).get("record");
      lastSyncedParamRef.current = nextParam;
      if (isValidSlug(nextParam, validSlugs)) {
        room.syncRecordFromUrl(nextParam);
        setActiveTrackIndex(0);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [room, validSlugs]);

  useEffect(() => {
    const preloadSrcs = [
      "/records/cgi.jpg",
      "/records/msc-nu-laguna.png",
      "/records/nu-laguna.jpg",
      "/music/helpdesk-agent.jpg",
      "/music/docextract.jpg",
      "/music/cgi-philippines.jpg",
      "/music/msc-nu-laguna.jpg",
      "/music/nu-laguna.jpg",
    ];
    for (const src of preloadSrcs) {
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
    }
  }, []);

  useEffect(() => {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "day" || attr === "night") {
      setTheme(attr);
      return;
    }
    const prefersDark =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const nextTheme: RoomTheme = prefersDark ? "night" : "day";
    document.documentElement.setAttribute("data-theme", nextTheme);
    setTheme(nextTheme);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: RoomTheme = prev === "day" ? "night" : "day";
      document.documentElement.setAttribute("data-theme", next);
      try {
        window.localStorage.setItem("exeryze-theme", next);
      } catch {
        // Ignore storage write errors in restricted contexts
      }
      return next;
    });
  }, []);

  const activeIndex = useMemo(() => {
    const idx = records.findIndex((r) => r.slug === room.activeSlug);
    return idx >= 0 ? idx : 0;
  }, [records, room.activeSlug]);

  const activeRecord = records[activeIndex] ?? records[0];

  const handleSelectRecord = useCallback(
    (slug: RecordSlug) => {
      room.selectRecord(slug);
      setActiveTrackIndex(0);
      lastSyncedParamRef.current = slug;
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `/?record=${slug}`);
      }
    },
    [room],
  );

  const stepRecord = useCallback(
    (delta: number) => {
      if (records.length === 0) return;
      const nextIdx = (activeIndex + delta + records.length) % records.length;
      const target = records[nextIdx];
      if (target) {
        handleSelectRecord(target.slug);
      }
    },
    [activeIndex, handleSelectRecord, records],
  );

  const openShelf = useCallback(
    (targetId = "catalogue") => {
      clearCloseTimer();
      clearOpenFrames();
      setIsShelfOpen(true);
      setActiveSection("shelf");
      if (typeof window === "undefined") return;

      rafOneRef.current = window.requestAnimationFrame(() => {
        rafTwoRef.current = window.requestAnimationFrame(() => {
          const el = document.getElementById(targetId);
          if (el && typeof el.scrollIntoView === "function") {
            el.scrollIntoView({
              behavior: prefersReducedMotion ? "auto" : "smooth",
              block: "start",
            });
          }
        });
      });
    },
    [clearCloseTimer, clearOpenFrames, prefersReducedMotion],
  );

  const closeShelfToWall = useCallback(() => {
    clearCloseTimer();
    clearOpenFrames();
    setActiveSection("wall");

    if (
      typeof window === "undefined" ||
      prefersReducedMotion ||
      window.scrollY <= 8
    ) {
      if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
        try {
          window.scrollTo({ top: 0, behavior: "auto" });
        } catch {
          // Ignore unimplemented scrollTo in jsdom
        }
      }
      setIsShelfOpen(false);
      return;
    }

    if (typeof window.scrollTo === "function") {
      try {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        // Ignore unimplemented scrollTo in jsdom
      }
    }
    const onScrollCheck = () => {
      if (window.scrollY <= 8) {
        window.removeEventListener("scroll", onScrollCheck);
        clearCloseTimer();
        setIsShelfOpen(false);
      }
    };
    window.addEventListener("scroll", onScrollCheck, { passive: true });
    closeTimerRef.current = window.setTimeout(() => {
      window.removeEventListener("scroll", onScrollCheck);
      closeTimerRef.current = null;
      setIsShelfOpen(false);
    }, 420);
  }, [clearCloseTimer, clearOpenFrames, prefersReducedMotion]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.replace(/^#/, "");
    if (
      hash === "catalogue" ||
      hash === "experience-ledger" ||
      hash.startsWith("record-")
    ) {
      openShelf(hash);
    }
  }, [openShelf]);

  const handleScrollToSection = useCallback(
    (section: "wall" | "shelf") => {
      if (section === "shelf") {
        openShelf("catalogue");
      } else {
        closeShelfToWall();
      }
    },
    [openShelf, closeShelfToWall],
  );

  const handleDrawerClick = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      const target = (e.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (!href) return;

      if (href === "#top") {
        e.preventDefault();
        closeShelfToWall();
        return;
      }

      if (href.startsWith("/?record=")) {
        const slugParam = new URLSearchParams(href.slice(2)).get("record");
        if (isValidSlug(slugParam, validSlugs)) {
          e.preventDefault();
          handleSelectRecord(slugParam);
          closeShelfToWall();
        }
      }
    },
    [closeShelfToWall, handleSelectRecord, validSlugs],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepRecord(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepRecord(-1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepRecord]);

  if (!activeRecord) return null;

  const isSpinning = room.isSpinning && !prefersReducedMotion;

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="top"
        className="relative flex h-dvh min-h-[620px] w-full flex-col overflow-hidden bg-[var(--fr-bg)] md:min-h-[640px]"
      >
        <RoomBackdrop
          theme={theme}
          reducedMotion={Boolean(prefersReducedMotion)}
        />

        <TopBar
          theme={theme}
          onToggleTheme={handleToggleTheme}
          activeSection={activeSection}
          onScrollToSection={handleScrollToSection}
        />

        <WallStage
          record={activeRecord}
          album={room.album}
          currentSong={room.currentSong}
          songIndex={room.songIndex}
          isMusicPlaying={room.isPlaying}
          isMuted={room.isMuted}
          volume={room.volume}
          isSpinning={isSpinning}
          activeTrackIndex={activeTrackIndex}
          onToggleSpin={room.toggleSpin}
          onToggleMusic={room.toggleMusic}
          onPrevSong={room.prevSong}
          onNextSong={room.nextSong}
          onChangeVolume={room.setVolume}
          onNavigateHash={openShelf}
        />

        <NowPlaying
          record={activeRecord}
          album={room.album}
          songIndex={room.songIndex}
          currentSong={room.currentSong}
          isMusicPlaying={room.isPlaying}
          isMuted={room.isMuted}
          volume={room.volume}
          currentTime={room.currentTime}
          duration={room.duration}
          activeTrackIndex={activeTrackIndex}
          onToggleMusic={room.toggleMusic}
          onPrevSong={room.prevSong}
          onNextSong={room.nextSong}
          onSelectSong={room.selectSong}
          onToggleMute={room.toggleMute}
          onChangeVolume={room.setVolume}
          onSeekFraction={room.seekToFraction}
          onPrevProject={() => stepRecord(-1)}
          onNextProject={() => stepRecord(1)}
          onSelectTrack={setActiveTrackIndex}
        />

        <RecordShelf
          records={records}
          mountedSlug={activeRecord.slug}
          onSelectRecord={handleSelectRecord}
        />

        {/* Down-arrow toggle that reveals the locked shelf & experience ledger */}
        <div className="pointer-events-none relative z-30 flex justify-center pb-3 md:absolute md:inset-x-0 md:bottom-[clamp(8px,1.4vh,16px)] md:pb-0">
          <button
            type="button"
            onClick={() =>
              isShelfOpen ? closeShelfToWall() : openShelf("catalogue")
            }
            aria-expanded={isShelfOpen}
            aria-controls="catalogue-drawer"
            className="btn-press pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--room-chrome-border)] bg-[var(--room-chrome-bg)] px-3.5 py-1 text-[11px] font-semibold text-[var(--wall-ink)] shadow-sm backdrop-blur-md hover:border-[var(--fr-accent)]"
          >
            <span>{isShelfOpen ? "Hide shelf" : "Shelf & liner notes"}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                isShelfOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>
        </div>

        <WelcomeModal
          open={room.isWelcomeOpen}
          record={activeRecord}
          album={room.album}
          onDropNeedle={room.dropNeedleFromWelcome}
          onBrowseQuietly={room.browseQuietly}
        />
      </div>

      {children && (
        <div
          id="catalogue-drawer"
          hidden={!isShelfOpen}
          onClick={handleDrawerClick}
        >
          {children}
        </div>
      )}
    </MotionConfig>
  );
}

function ListeningRoomFallback({
  projects,
  caseStudies,
  experiences = EXPERIENCE,
  children,
}: ListeningRoomProps) {
  const records = buildWallRecords(projects, caseStudies, experiences);
  const firstRecord = records[0];
  if (!firstRecord) return null;
  const firstAlbum = getListeningAlbum(firstRecord.slug);
  const firstSong = firstAlbum.tracks[0] ?? {
    index: 0,
    number: 1,
    title: firstAlbum.title,
    durationSec: 0,
  };

  return (
    <>
      <div
        id="top"
        className="relative flex h-dvh min-h-[620px] w-full flex-col overflow-hidden bg-[var(--fr-bg)] md:min-h-[640px]"
      >
        <img
          src="/room/room-day.jpg"
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <TopBar
          theme="day"
          onToggleTheme={() => {}}
          activeSection="wall"
          onScrollToSection={() => {}}
        />
        <WallStage
          record={firstRecord}
          album={firstAlbum}
          currentSong={firstSong}
          songIndex={0}
          isMusicPlaying={false}
          isMuted={false}
          volume={0.25}
          isSpinning={false}
          activeTrackIndex={0}
          onToggleSpin={() => {}}
          onToggleMusic={() => {}}
          onPrevSong={() => {}}
          onNextSong={() => {}}
          onChangeVolume={() => {}}
        />
        <RecordShelf
          records={records}
          mountedSlug={firstRecord.slug}
          onSelectRecord={() => {}}
        />
      </div>
      {children && (
        <div id="catalogue-drawer" hidden>
          {children}
        </div>
      )}
    </>
  );
}

function ListeningRoomShell(props: ListeningRoomProps) {
  const existing = useOptionalRoomAudio();
  const searchParams = useSearchParams();
  if (existing) {
    return <ListeningRoomInner {...props} />;
  }
  const records = buildWallRecords(
    props.projects,
    props.caseStudies,
    props.experiences ?? EXPERIENCE,
  );
  const validSlugs = records.map((r) => r.slug);
  const paramSlug = searchParams?.get("record") ?? null;
  const initialSlug = isValidSlug(paramSlug, validSlugs)
    ? paramSlug
    : (validSlugs[0] ?? "helpdesk-agent");

  return (
    <RoomAudioProvider initialSlug={initialSlug}>
      <ListeningRoomInner {...props} />
    </RoomAudioProvider>
  );
}

export function ListeningRoom(props: ListeningRoomProps) {
  return (
    <Suspense fallback={<ListeningRoomFallback {...props} />}>
      <ListeningRoomShell {...props} />
    </Suspense>
  );
}
