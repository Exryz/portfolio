"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Disc3, Play, VolumeX } from "lucide-react";
import type { ListeningAlbum } from "@/data/listening";
import type { WallRecord } from "@/data/records";
import { ProjectSleeve } from "./ProjectSleeve";

interface WelcomeModalProps {
  open: boolean;
  record: WallRecord;
  album: ListeningAlbum;
  onDropNeedle: () => void;
  onBrowseQuietly: () => void;
}

export function WelcomeModal({
  open,
  record,
  album,
  onDropNeedle,
  onBrowseQuietly,
}: WelcomeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onBrowseQuietly();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onBrowseQuietly]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onBrowseQuietly}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/32 px-4 backdrop-blur-[4px]"
        >
          <motion.section
            role="region"
            aria-label="Listening room welcome"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[436px] rounded-2xl border border-[var(--room-chrome-border)] bg-[var(--room-chrome-bg)] p-6 shadow-[0_28px_64px_-16px_rgba(8,12,22,0.5)] backdrop-blur-2xl"
          >
            <div className="flex items-center gap-3">
              <img
                src="/brand/logo.png"
                alt="Exeryze profile mark"
                width={36}
                height={36}
                className="h-9 w-9 rounded-full border border-[var(--room-chrome-border)] bg-white object-cover"
              />
              <span className="font-mono-code text-[11px] font-medium tracking-[0.14em] text-[var(--wall-muted)] uppercase">
                Exeryze · Listening Room
              </span>
            </div>

            <h2 className="mt-4 font-display text-[clamp(1.5rem,2.4vw,1.95rem)] leading-[1.08] font-medium text-[var(--wall-ink)]">
              Pull a record from the shelf.
            </h2>

            <p className="mt-2.5 text-[13.5px] leading-relaxed text-[var(--wall-muted)]">
              Five vinyl sleeves map to production AI systems, interactive RAG and OCR
              sandboxes, internship work, leadership, and computer science research. Drop
              the needle to spin Track 1 at 25% volume, or step inside quietly.
            </p>

            {/* Queued starter record preview */}
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-[var(--room-chrome-border)] bg-[var(--fr-bg)]/70 p-2.5">
              <div className="relative h-11 w-11 shrink-0">
                <ProjectSleeve
                  slug={record.slug}
                  name={record.title}
                  catalogNo={record.catalogNo}
                  size="sm"
                  className="h-11 w-11 rounded-[4px]"
                />
                <img
                  src={album.coverSrc}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1 -right-1 h-5 w-5 rounded-[3px] object-cover opacity-85 ring-1 ring-white/50 shadow-xs"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono-code text-[10px] font-medium text-[var(--wall-muted)] uppercase">
                  Queued · {record.catalogNo}
                </p>
                <p className="truncate text-[13px] font-semibold text-[var(--wall-ink)]">
                  {record.title}
                </p>
                <p className="truncate text-[11.5px] text-[var(--wall-muted)]">
                  {album.artist} — {album.shortTitle}
                </p>
              </div>
              <Disc3 className="h-4 w-4 shrink-0 text-[var(--wall-muted)]" aria-hidden="true" />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onDropNeedle}
                className="btn-press inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--wall-ink)] px-4 text-[13px] font-semibold text-[var(--fr-bg)] shadow-sm hover:opacity-90"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Drop the needle</span>
              </button>

              <button
                type="button"
                onClick={onBrowseQuietly}
                className="btn-press inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--room-chrome-border)] bg-[var(--fr-bg)]/75 px-4 text-[13px] font-semibold text-[var(--wall-ink)] hover:border-[var(--fr-accent)]"
              >
                <VolumeX className="h-3.5 w-3.5 text-[var(--wall-muted)]" aria-hidden="true" />
                <span>Browse quietly</span>
              </button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
