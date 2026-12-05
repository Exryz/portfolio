"use client";

import Link from "next/link";
import { SkipBack, SkipForward } from "lucide-react";
import type { WallRecord } from "@/data/records";
import { ProjectSleeve } from "./ProjectSleeve";

interface NowPlayingProps {
  record: WallRecord;
  activeTrackIndex: number;
  onPrevProject: () => void;
  onNextProject: () => void;
  onSelectTrack: (index: number) => void;
}

export function NowPlaying({
  record,
  activeTrackIndex,
  onPrevProject,
  onNextProject,
  onSelectTrack,
}: NowPlayingProps) {
  const activeTrack = record.tracks[activeTrackIndex] ?? record.tracks[0];

  return (
    <aside
      aria-label="Now playing"
      className="pointer-events-auto absolute right-[clamp(24px,19vw,272px)] bottom-[clamp(184px,24.5vh,228px)] z-25 hidden w-[296px] overflow-hidden rounded-xl border border-[var(--room-chrome-border)] bg-[var(--room-chrome-bg)] shadow-[0_14px_34px_-10px_rgba(16,20,30,0.22)] backdrop-blur-xl md:block"
    >
      <div className="flex items-center gap-3 px-3 py-2.5">
        <ProjectSleeve
          slug={record.slug}
          name={record.title}
          catalogNo={record.catalogNo}
          size="sm"
          className="h-9 w-9 shrink-0 rounded-[4px]"
        />

        <div className="min-w-0 flex-1">
          <p className="truncate text-[11.5px] font-semibold text-[var(--wall-ink)]">
            Now playing: {record.title}
          </p>
          <p className="mt-0.5 truncate font-mono-code text-[10px] text-[var(--wall-muted)]">
            {activeTrack?.code} · {activeTrack?.title}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={onPrevProject}
            aria-label="Previous record"
            className="btn-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--wall-muted)] hover:bg-[var(--fr-accent-soft)] hover:text-[var(--wall-ink)]"
          >
            <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onNextProject}
            aria-label="Next record"
            className="btn-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--wall-muted)] hover:bg-[var(--fr-accent-soft)] hover:text-[var(--wall-ink)]"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Tracklist controls: project tracks navigate to deep-dive anchors; history tracks cycle highlights */}
      <div className="flex items-center justify-between gap-1 border-t border-[var(--room-chrome-border)] px-2.5 py-1.5">
        {record.tracks.map((track, idx) => {
          const isCurrent = idx === activeTrackIndex;
          const pillClass = `btn-press rounded px-1.5 py-0.5 font-mono-code text-[10px] transition-colors ${
            isCurrent
              ? "bg-[var(--wall-ink)] font-semibold text-[var(--fr-bg)]"
              : "text-[var(--wall-muted)] hover:bg-[var(--fr-accent-soft)] hover:text-[var(--wall-ink)]"
          }`;

          if (record.kind === "project") {
            return (
              <Link
                key={track.code}
                href={track.href}
                onClick={() => onSelectTrack(idx)}
                title={`${track.code} — ${track.title}`}
                className={pillClass}
              >
                {track.code}
              </Link>
            );
          }

          return (
            <button
              key={track.code}
              type="button"
              onClick={() => onSelectTrack(idx)}
              title={`${track.code} — ${track.title}`}
              className={`cursor-pointer ${pillClass}`}
            >
              {track.code}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
