"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { MotionConfig, useReducedMotion } from "motion/react";
import type { CaseStudy, CaseStudySlug } from "@/data/case-studies";
import type { PortfolioProject } from "@/data/portfolio";
import { buildProjectRecords } from "@/data/records";
import { NowPlaying } from "./NowPlaying";
import { RecordShelf } from "./RecordShelf";
import { TopBar, type RoomTheme } from "./TopBar";
import { WallStage } from "./WallStage";

interface ListeningRoomProps {
  projects: readonly PortfolioProject[];
  caseStudies: readonly CaseStudy[];
}

function isValidSlug(
  value: string | null,
  validSlugs: readonly CaseStudySlug[],
): value is CaseStudySlug {
  return value !== null && (validSlugs as readonly string[]).includes(value);
}

function ListeningRoomInner({ projects, caseStudies }: ListeningRoomProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();

  const records = useMemo(
    () => buildProjectRecords(projects, caseStudies),
    [projects, caseStudies],
  );
  const validSlugs = useMemo(() => records.map((r) => r.slug), [records]);
  const fallbackSlug: CaseStudySlug = validSlugs[0] ?? "helpdesk-agent";

  const paramSlug = searchParams?.get("record") ?? null;
  const initialSlug = isValidSlug(paramSlug, validSlugs)
    ? paramSlug
    : fallbackSlug;

  const [mountedSlug, setMountedSlug] = useState<CaseStudySlug>(initialSlug);
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [userSpinPreference, setUserSpinPreference] = useState(true);
  const [theme, setTheme] = useState<RoomTheme>("day");
  const [activeSection, setActiveSection] = useState<"wall" | "shelf">("wall");

  // Keep mounted record synced if URL ?record= changes externally
  useEffect(() => {
    if (isValidSlug(paramSlug, validSlugs) && paramSlug !== mountedSlug) {
      setMountedSlug(paramSlug);
      setActiveTrackIndex(0);
    }
  }, [paramSlug, validSlugs, mountedSlug]);

  // Hydrate theme from pre-paint document attribute or media query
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
    const idx = records.findIndex((r) => r.slug === mountedSlug);
    return idx >= 0 ? idx : 0;
  }, [records, mountedSlug]);

  const activeRecord = records[activeIndex] ?? records[0];

  const handleSelectRecord = useCallback(
    (slug: CaseStudySlug) => {
      setMountedSlug(slug);
      setActiveTrackIndex(0);
      setUserSpinPreference(true);
      router.replace(`/?record=${slug}`, { scroll: false });
    },
    [router],
  );

  const stepProject = useCallback(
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

  const handleScrollToSection = useCallback(
    (section: "wall" | "shelf") => {
      setActiveSection(section);
      const targetId = section === "shelf" ? "catalogue" : "top";
      const el = document.getElementById(targetId);
      if (!el) return;
      el.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    },
    [prefersReducedMotion],
  );

  // Global Left/Right arrow navigation across projects when focus is not inside a form control
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepProject(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepProject(-1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepProject]);

  if (!activeRecord) return null;

  const isSpinning = userSpinPreference && !prefersReducedMotion;

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="top"
        className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-[var(--fr-bg)] md:h-dvh md:min-h-[640px]"
      >
        {/* Day ("Silver Morning") & Night ("Night of Shooting Stars") backdrops */}
        <Image
          src="/room/room-day.jpg"
          alt=""
          fill
          sizes="100vw"
          priority={theme === "day"}
          className={`pointer-events-none object-cover object-center transition-opacity duration-500 ${
            theme === "day" ? "opacity-100" : "opacity-0"
          }`}
        />
        <Image
          src="/room/room-night.jpg"
          alt=""
          fill
          sizes="100vw"
          priority={theme === "night"}
          className={`pointer-events-none object-cover object-center transition-opacity duration-500 ${
            theme === "night" ? "opacity-100" : "opacity-0"
          }`}
        />

        <TopBar
          theme={theme}
          onToggleTheme={handleToggleTheme}
          activeSection={activeSection}
          onScrollToSection={handleScrollToSection}
        />

        <WallStage
          record={activeRecord}
          isSpinning={isSpinning}
          activeTrackIndex={activeTrackIndex}
          onToggleSpin={() => setUserSpinPreference((prev) => !prev)}
        />

        <NowPlaying
          record={activeRecord}
          activeTrackIndex={activeTrackIndex}
          onPrevProject={() => stepProject(-1)}
          onNextProject={() => stepProject(1)}
          onSelectTrack={setActiveTrackIndex}
        />

        <RecordShelf
          records={records}
          mountedSlug={activeRecord.slug}
          onSelectRecord={handleSelectRecord}
        />
      </div>
    </MotionConfig>
  );
}

function ListeningRoomFallback({ projects, caseStudies }: ListeningRoomProps) {
  const records = buildProjectRecords(projects, caseStudies);
  const firstRecord = records[0];
  if (!firstRecord) return null;

  return (
    <div
      id="top"
      className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-[var(--fr-bg)] md:h-dvh md:min-h-[640px]"
    >
      <Image
        src="/room/room-day.jpg"
        alt=""
        fill
        sizes="100vw"
        priority
        className="pointer-events-none object-cover object-center"
      />
      <TopBar
        theme="day"
        onToggleTheme={() => {}}
        activeSection="wall"
        onScrollToSection={() => {}}
      />
      <WallStage
        record={firstRecord}
        isSpinning={false}
        activeTrackIndex={0}
        onToggleSpin={() => {}}
      />
      <RecordShelf
        records={records}
        mountedSlug={firstRecord.slug}
        onSelectRecord={() => {}}
      />
    </div>
  );
}

export function ListeningRoom(props: ListeningRoomProps) {
  return (
    <Suspense fallback={<ListeningRoomFallback {...props} />}>
      <ListeningRoomInner {...props} />
    </Suspense>
  );
}
