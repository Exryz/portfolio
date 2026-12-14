"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { CASE_STUDIES } from "@/data/case-studies";
import { EXPERIENCE, PROJECTS } from "@/data/portfolio";
import { buildWallRecords } from "@/data/records";
import { ProjectSleeve } from "./ProjectSleeve";
import { useOptionalRoomAudio } from "./RoomAudioProvider";

export function GlobalNowPlayingDock() {
  const pathname = usePathname();
  const room = useOptionalRoomAudio();

  const records = useMemo(
    () => buildWallRecords(PROJECTS, CASE_STUDIES, EXPERIENCE),
    [],
  );

  if (!room || pathname === "/") {
    return null;
  }

  const record = records.find((r) => r.slug === room.activeSlug) ?? records[0];
  if (!record) return null;

  const displayedVolPct = room.isMuted ? 0 : Math.round(room.volume * 100);
  const progressPct =
    room.duration > 0
      ? Math.min(100, Math.max(0, (room.currentTime / room.duration) * 100))
      : 0;

  return (
    <aside
      aria-label="Persistent music player"
      className="fixed right-4 bottom-4 z-40 w-[min(368px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-[var(--c-border)] bg-[var(--surface)]/95 shadow-[0_14px_34px_-10px_rgba(16,20,30,0.28)] backdrop-blur-md"
    >
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <Link
          href={`/?record=${record.slug}`}
          title={`Return to ${record.title} on the wall`}
          className="relative h-9 w-9 shrink-0"
        >
          <ProjectSleeve
            slug={record.slug}
            name={record.title}
            catalogNo={record.catalogNo}
            size="sm"
            className="h-9 w-9 rounded-[4px]"
          />
          <img
            src={room.album.coverSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute -top-1 -right-1 h-4 w-4 rounded-[3px] object-cover opacity-90 ring-1 ring-white/50 shadow-xs"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                room.isPlaying ? "animate-pulse bg-[var(--fr-accent)]" : "bg-[var(--muted)]"
              }`}
              aria-hidden="true"
            />
            <p className="truncate text-[11.5px] font-semibold text-[var(--ink)]">
              {record.title} · {room.album.shortTitle}
            </p>
          </div>
          <p className="mt-0.5 truncate font-mono-code text-[10px] text-[var(--muted)]">
            {String(room.songIndex + 1).padStart(2, "0")}/{room.album.tracks.length} ·{" "}
            {room.currentSong.title} — {room.album.artist}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={room.prevSong}
            aria-label="Previous song"
            className="btn-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--fr-accent-soft)] hover:text-[var(--ink)]"
          >
            <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={room.toggleMusic}
            aria-label={room.isPlaying ? "Pause music" : "Play music"}
            className="btn-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[var(--ink)] text-[var(--bg)] hover:opacity-90"
          >
            {room.isPlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5 translate-x-[0.5px]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={room.nextSong}
            aria-label="Next song"
            className="btn-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--fr-accent-soft)] hover:text-[var(--ink)]"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={room.toggleMute}
            aria-label={room.isMuted ? "Unmute music" : "Mute music"}
            className="btn-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--fr-accent-soft)] hover:text-[var(--ink)]"
          >
            {room.isMuted || room.volume <= 0 ? (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            ) : room.volume <= 0.5 ? (
              <Volume1 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={displayedVolPct}
            onChange={(e) => room.setVolume(Number(e.target.value) / 100)}
            aria-label="Music volume"
            title={`Volume: ${displayedVolPct}%`}
            className="mx-0.5 hidden h-1 w-12 cursor-pointer accent-[var(--ink)] sm:block"
          />
        </div>
      </div>

      <div
        role="slider"
        tabIndex={0}
        aria-label="Persistent playback progress"
        aria-valuemin={0}
        aria-valuemax={Math.max(1, Math.floor(room.duration))}
        aria-valuenow={Math.floor(room.currentTime)}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          if (rect.width > 0) {
            room.seekToFraction((e.clientX - rect.left) / rect.width);
          }
        }}
        className="h-1 w-full cursor-pointer bg-[var(--c-border)]"
      >
        <div
          className="h-full transition-[width] duration-300"
          style={{
            width: `${progressPct}%`,
            backgroundColor: record.theme.accentPrimary,
          }}
        />
      </div>
    </aside>
  );
}
