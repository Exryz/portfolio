"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, BookOpen, Disc3 } from "lucide-react";
import type { RecordCta, WallRecord } from "@/data/records";
import { ProjectSleeve } from "./ProjectSleeve";
import { Tonearm } from "./Tonearm";
import { Vinyl } from "./Vinyl";

interface WallStageProps {
  record: WallRecord;
  isSpinning: boolean;
  activeTrackIndex: number;
  onToggleSpin: () => void;
  onNavigateHash?: (hashId: string) => void;
}

function CtaLink({
  cta,
  variant,
  accentColor,
  onNavigateHash,
}: {
  cta: RecordCta;
  variant: "primary" | "secondary";
  accentColor: string;
  onNavigateHash?: (hashId: string) => void;
}) {
  const isPrimary = variant === "primary";
  const classes = isPrimary
    ? "btn-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--room-chrome-border)] bg-[var(--room-chrome-bg)] px-3.5 text-[12.5px] font-semibold text-[var(--wall-ink)] backdrop-blur-md hover:border-[var(--fr-accent)]"
    : "btn-press inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--wall-ink)] px-3.5 text-[12.5px] font-semibold text-[var(--fr-bg)] hover:opacity-90";

  if (cta.external) {
    return (
      <a href={cta.href} target="_blank" rel="noreferrer" className={classes}>
        <Disc3 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{cta.label}</span>
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    );
  }

  if (cta.href.startsWith("/#")) {
    const hashId = cta.href.slice(2);
    return (
      <a
        href={`#${hashId}`}
        onClick={(e) => {
          e.preventDefault();
          if (onNavigateHash) {
            onNavigateHash(hashId);
            return;
          }
          const el = document.getElementById(hashId);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }}
        className={classes}
      >
        {isPrimary ? (
          <BookOpen className="h-3.5 w-3.5" style={{ color: accentColor }} aria-hidden="true" />
        ) : (
          <Disc3 className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{cta.label}</span>
        {!isPrimary && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
      </a>
    );
  }

  return (
    <Link href={cta.href} className={classes}>
      {isPrimary ? (
        <BookOpen className="h-3.5 w-3.5" style={{ color: accentColor }} aria-hidden="true" />
      ) : (
        <Disc3 className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{cta.label}</span>
      {!isPrimary && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
    </Link>
  );
}

export function WallStage({
  record,
  isSpinning,
  activeTrackIndex,
  onToggleSpin,
  onNavigateHash,
}: WallStageProps) {
  const { catalogNo, eyebrow, title, subtitle, summary, stack, tracks, theme } = record;
  const currentTrack = tracks[activeTrackIndex] ?? tracks[0];

  return (
    <section
      aria-label="Mounted project record"
      className="pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-center px-5 pt-4 pb-2 md:absolute md:inset-x-0 md:top-[clamp(66px,11vh,108px)] md:bottom-[clamp(172px,24vh,234px)] md:pr-[clamp(20px,3vw,44px)] md:pl-[clamp(96px,11vw,180px)] md:pt-0 md:pb-0"
    >
      <div className="flex w-full max-w-[960px] flex-col items-center justify-center gap-4 md:flex-row md:gap-[clamp(20px,3vw,42px)]">
        {/* Desktop Left Typography Block + CTAs inside stationary frosted card */}
        <div className="pointer-events-auto hidden w-[clamp(240px,25vw,312px)] shrink-0 self-center rounded-2xl border border-[var(--room-chrome-border)] bg-[var(--room-chrome-bg)] p-5 shadow-[0_18px_42px_-12px_rgba(12,16,26,0.28)] backdrop-blur-xl md:block">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={record.slug}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.13, ease: [0.23, 1, 0.32, 1] }}
            >
              <p className="font-mono-code text-[11px] font-medium tracking-[0.14em] text-[var(--wall-muted)] uppercase">
                {eyebrow}
              </p>

              <h1 className="mt-1.5 font-display text-[clamp(1.6rem,2.4vw,2.2rem)] leading-[1.02] font-medium text-[var(--wall-ink)]">
                {title}
              </h1>

              {subtitle && (
                <div className="mt-1.5 flex items-center gap-2 font-mono-code text-[11px] font-medium text-[var(--wall-ink)]">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full ring-1 ring-black/15"
                    style={{ backgroundColor: theme.accentTrim }}
                  />
                  <span className="truncate">{subtitle}</span>
                </div>
              )}

              <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-relaxed text-[var(--wall-muted)]">
                {summary}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {stack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[var(--room-chrome-border)] bg-[var(--fr-bg)]/65 px-2 py-0.5 font-mono-code text-[10.5px] text-[var(--wall-ink)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <CtaLink
                  cta={record.primaryCta}
                  variant="primary"
                  accentColor={theme.accentPrimary}
                  onNavigateHash={onNavigateHash}
                />
                <CtaLink
                  cta={record.secondaryCta}
                  variant="secondary"
                  accentColor={theme.accentPrimary}
                  onNavigateHash={onNavigateHash}
                />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Center Mounted Sleeve + Sliding Vinyl Disc + Wall Tonearm */}
        <div className="pointer-events-auto relative mr-10 aspect-square w-[clamp(148px,40vw,196px)] shrink-0 select-none md:mr-[clamp(48px,7vw,98px)] md:w-[clamp(200px,21.5vw,258px)]">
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
              labelColor={theme.vinylLabelBg}
              labelRingColor={theme.vinylLabelRing}
              showMotif={theme.showBlueMoonWeed}
              isSpinning={isSpinning}
            />
          </motion.div>

          <div
            onClick={onToggleSpin}
            aria-hidden="true"
            className="relative z-10 h-full w-full cursor-pointer overflow-hidden rounded-[4px] bg-[var(--fr-surface)]"
            style={{ boxShadow: "var(--sleeve-shadow)" }}
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={record.slug}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 1, transition: { duration: 0.18 } }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                className="absolute inset-0 h-full w-full"
              >
                <ProjectSleeve
                  slug={record.slug}
                  name={title}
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

        {/* Mobile (<768px) Typography + CTAs inside frosted card below centered sleeve */}
        <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-[var(--room-chrome-border)] bg-[var(--room-chrome-bg)] p-3.5 text-center shadow-[0_14px_32px_-10px_rgba(12,16,26,0.24)] backdrop-blur-xl md:hidden">
          <p className="font-mono-code text-[10.5px] font-medium tracking-[0.14em] text-[var(--wall-muted)] uppercase">
            {eyebrow} · {currentTrack?.code} {currentTrack?.title}
          </p>
          <h1 className="mt-1 font-display text-2xl font-medium text-[var(--wall-ink)]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-0.5 font-mono-code text-[10.5px] text-[var(--wall-muted)]">
              {subtitle}
            </p>
          )}
          <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-[var(--wall-muted)]">
            {summary}
          </p>

          <div className="mt-2 flex flex-wrap justify-center gap-1.5">
            {stack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-[var(--room-chrome-border)] bg-[var(--fr-bg)]/65 px-2 py-0.5 font-mono-code text-[10px] text-[var(--wall-ink)]"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <CtaLink
              cta={record.primaryCta}
              variant="primary"
              accentColor={theme.accentPrimary}
              onNavigateHash={onNavigateHash}
            />
            <CtaLink
              cta={record.secondaryCta}
              variant="secondary"
              accentColor={theme.accentPrimary}
              onNavigateHash={onNavigateHash}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
