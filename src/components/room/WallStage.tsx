"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, BookOpen, Disc3 } from "lucide-react";
import type { ProjectRecord } from "@/data/records";
import { ProjectSleeve } from "./ProjectSleeve";
import { Tonearm } from "./Tonearm";
import { Vinyl } from "./Vinyl";

interface WallStageProps {
  record: ProjectRecord;
  isSpinning: boolean;
  activeTrackIndex: number;
  onToggleSpin: () => void;
}

export function WallStage({
  record,
  isSpinning,
  activeTrackIndex,
  onToggleSpin,
}: WallStageProps) {
  const { project, caseStudy, catalogNo, year, tracks } = record;
  const currentTrack = tracks[activeTrackIndex] ?? tracks[0];

  return (
    <section
      aria-label="Mounted project record"
      className="pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-center px-5 pt-16 pb-2 md:absolute md:inset-x-0 md:top-[clamp(66px,11vh,108px)] md:bottom-[clamp(172px,24vh,234px)] md:pl-[clamp(120px,14vw,204px)] md:pr-[clamp(20px,3vw,44px)] md:pt-0 md:pb-0"
    >
      <div className="flex w-full max-w-[920px] flex-col items-center justify-center gap-6 md:flex-row md:gap-[clamp(20px,3vw,42px)]">
        {/* Desktop Left Typography Block + CTAs */}
        <div className="pointer-events-auto hidden w-[clamp(216px,22vw,286px)] shrink-0 self-end pb-1 md:block">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={record.slug}
              initial={{ opacity: 0, y: 8, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(2px)" }}
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            >
              <p className="font-mono-code text-[11px] font-medium tracking-[0.14em] text-[var(--wall-muted)] uppercase">
                LP · {year} · {catalogNo}
              </p>

              <h1 className="mt-1.5 font-display text-[clamp(1.7rem,2.6vw,2.45rem)] leading-[0.98] font-medium text-[var(--wall-ink)]">
                {project.name}
              </h1>

              <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-relaxed text-[var(--wall-muted)]">
                {project.tagline}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {project.stack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[var(--room-chrome-border)] bg-[var(--room-chrome-bg)] px-2 py-0.5 font-mono-code text-[10.5px] text-[var(--wall-ink)] backdrop-blur-sm"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/projects/${record.slug}`}
                  className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--room-chrome-border)] bg-[var(--room-chrome-bg)] px-3.5 text-[12.5px] font-semibold text-[var(--wall-ink)] backdrop-blur-md hover:border-[var(--fr-accent)]"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[var(--fr-accent)]" aria-hidden="true" />
                  <span>Read the liner notes</span>
                </Link>

                <Link
                  href={caseStudy.sandboxHref}
                  className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--wall-ink)] px-3.5 text-[12.5px] font-semibold text-[var(--fr-bg)] hover:opacity-90"
                >
                  <Disc3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Drop the needle</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Center Mounted Sleeve + Sliding Vinyl Disc + Wall Tonearm */}
        <div className="pointer-events-auto relative mr-10 aspect-square w-[clamp(172px,46vw,210px)] shrink-0 select-none md:mr-[clamp(48px,7vw,98px)] md:w-[clamp(200px,21.5vw,258px)]">
          {/* Sliding Vinyl Disc behind sleeve (decorative pointer affordance) */}
          <motion.div
            onClick={onToggleSpin}
            aria-hidden="true"
            animate={{ x: "42%" }}
            transition={{ type: "spring", duration: 0.52, bounce: 0.06 }}
            className="absolute top-[3%] left-[3%] z-0 h-[94%] w-[94%] cursor-pointer rounded-full md:translate-x-0"
          >
            <Vinyl
              slug={record.slug}
              catalogNo={catalogNo}
              labelColor={record.spineBg}
              isSpinning={isSpinning}
            />
          </motion.div>

          {/* Mounted Cardboard Sleeve (decorative pointer affordance) */}
          <div
            onClick={onToggleSpin}
            aria-hidden="true"
            className="relative z-10 h-full w-full cursor-pointer overflow-hidden rounded-[4px]"
            style={{ boxShadow: "var(--sleeve-shadow)" }}
          >
            <AnimatePresence mode="popLayout">
              <motion.div
                key={record.slug}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
                className="h-full w-full"
              >
                <ProjectSleeve
                  slug={record.slug}
                  name={project.name}
                  catalogNo={catalogNo}
                  size="lg"
                  className="h-full w-full"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <Tonearm
            isDropped={isSpinning}
            trackOffset={activeTrackIndex * 2}
          />
        </div>

        {/* Mobile (<768px) Typography + CTAs cleanly stacked below centered sleeve */}
        <div className="pointer-events-auto w-full max-w-md text-center md:hidden">
          <p className="font-mono-code text-[11px] font-medium tracking-[0.14em] text-[var(--wall-muted)] uppercase">
            LP · {year} · {catalogNo} · {currentTrack?.code} {currentTrack?.title}
          </p>
          <h1 className="mt-1 font-display text-2xl font-medium text-[var(--wall-ink)]">
            {project.name}
          </h1>
          <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-[var(--wall-muted)]">
            {project.tagline}
          </p>

          <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
            {project.stack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-[var(--room-chrome-border)] bg-[var(--room-chrome-bg)] px-2 py-0.5 font-mono-code text-[10px] text-[var(--wall-ink)]"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href={`/projects/${record.slug}`}
              className="btn-press inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--room-chrome-border)] bg-[var(--room-chrome-bg)] px-3.5 text-[13px] font-semibold text-[var(--wall-ink)] backdrop-blur-md"
            >
              <BookOpen className="h-3.5 w-3.5 text-[var(--fr-accent)]" aria-hidden="true" />
              <span>Read the liner notes</span>
            </Link>

            <Link
              href={caseStudy.sandboxHref}
              className="btn-press inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--wall-ink)] px-3.5 text-[13px] font-semibold text-[var(--fr-bg)]"
            >
              <Disc3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Drop the needle</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
