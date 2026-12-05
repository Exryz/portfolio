"use client";

import Link from "next/link";
import { useState, type MouseEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ListMusic,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { ListeningAlbum, MusicTrack } from "@/data/listening";
import type { WallRecord } from "@/data/records";
import { ProjectSleeve } from "./ProjectSleeve";

interface NowPlayingProps {
  record: WallRecord;
  album: ListeningAlbum;
  songIndex: number;
  currentSong: MusicTrack;
  isMusicPlaying: boolean;
  isMuted: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  activeTrackIndex: number;
  onToggleMusic: () => void;
  onPrevSong: () => void;
  onNextSong: () => void;
  onSelectSong: (index: number) => void;
  onToggleMute: () => void;
  onChangeVolume: (volume: number) => void;
  onSeekFraction: (fraction: number) => void;
  onPrevProject: () => void;
  onNextProject: () => void;
  onSelectTrack: (index: number) => void;
}

function formatDuration(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

export function NowPlaying({
  record,
  album,
  songIndex,
  currentSong,
  isMusicPlaying,
  isMuted,
  volume,
  currentTime,
  duration,
  activeTrackIndex,
  onToggleMusic,
  onPrevSong,
  onNextSong,
  onSelectSong,
  onToggleMute,
  onChangeVolume,
  onSeekFraction,
  onPrevProject,
  onNextProject,
  onSelectTrack,
}: NowPlayingProps) {
  const [isTracklistOpen, setIsTracklistOpen] = useState(false);

  const displayedVolPct = isMuted ? 0 : Math.round(volume * 100);
  const progressPct =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  function handleProgressClick(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    onSeekFraction((e.clientX - rect.left) / rect.width);
  }

  return (
    <aside
      aria-label="Now playing"
      className={`pointer-events-auto absolute right-[clamp(20px,14vw,224px)] bottom-[clamp(184px,24.5vh,228px)] hidden w-[376px] overflow-hidden rounded-xl border border-[var(--room-chrome-border)] bg-[var(--room-chrome-bg)] shadow-[0_14px_34px_-10px_rgba(16,20,30,0.22)] backdrop-blur-xl md:block ${
        isTracklistOpen ? "z-35" : "z-25"
      }`}
    >
      {/* Expandable full-album tracklist drawer */}
      {isTracklistOpen && (
        <div className="border-b border-[var(--room-chrome-border)] bg-[var(--fr-bg)]/55">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--room-chrome-border)] px-3 py-1.5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10.5px] font-semibold text-[var(--wall-ink)]">
                {album.title}
              </p>
              <p className="truncate font-mono-code text-[9.5px] text-[var(--wall-muted)]">
                {album.artist} · {album.tracks.length} tracks
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={onPrevProject}
                aria-label="Previous record"
                className="btn-press flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[var(--wall-muted)] hover:bg-[var(--fr-accent-soft)] hover:text-[var(--wall-ink)]"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onNextProject}
                aria-label="Next record"
                className="btn-press flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[var(--wall-muted)] hover:bg-[var(--fr-accent-soft)] hover:text-[var(--wall-ink)]"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="max-h-[184px] overflow-y-auto px-1.5 py-1.5">
            {album.tracks.map((track) => {
              const active = track.index === songIndex;
              return (
                <button
                  key={`${album.id}-${track.index}`}
                  type="button"
                  onClick={() => onSelectSong(track.index)}
                  className={`flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-left transition-colors ${
                    active
                      ? "bg-[var(--wall-ink)] text-[var(--fr-bg)]"
                      : "text-[var(--wall-ink)] hover:bg-[var(--fr-accent-soft)]"
                  }`}
                >
                  <span
                    className={`w-5 shrink-0 font-mono-code text-[9.5px] tabular-nums ${
                      active ? "opacity-85" : "text-[var(--wall-muted)]"
                    }`}
                  >
                    {String(track.number).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[11px] font-medium">
                    {track.title}
                  </span>
                  <span
                    className={`shrink-0 font-mono-code text-[9.5px] tabular-nums ${
                      active ? "opacity-80" : "text-[var(--wall-muted)]"
                    }`}
                  >
                    {formatDuration(track.durationSec)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main transport bar */}
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <div className="relative h-10 w-10 shrink-0">
          <ProjectSleeve
            slug={record.slug}
            name={record.title}
            catalogNo={record.catalogNo}
            size="sm"
            className="h-10 w-10 rounded-[4px]"
          />
          <img
            src={album.coverSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute -top-1 -right-1 h-4.5 w-4.5 rounded-[3px] object-cover opacity-85 ring-1 ring-white/50 shadow-xs"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[11.5px] font-semibold text-[var(--wall-ink)]">
            Now playing: {record.title}
          </p>
          <p className="mt-0.5 truncate font-mono-code text-[10px] text-[var(--wall-muted)]">
            {String(songIndex + 1).padStart(2, "0")}/{album.tracks.length} ·{" "}
            {currentSong.title} — {album.artist}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={onPrevSong}
            aria-label="Previous song"
            className="btn-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--wall-muted)] hover:bg-[var(--fr-accent-soft)] hover:text-[var(--wall-ink)]"
          >
            <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={isMusicPlaying ? "Pause music" : "Play music"}
            className="btn-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[var(--wall-ink)] text-[var(--fr-bg)] hover:opacity-90"
          >
            {isMusicPlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5 translate-x-[0.5px]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onNextSong}
            aria-label="Next song"
            className="btn-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--wall-muted)] hover:bg-[var(--fr-accent-soft)] hover:text-[var(--wall-ink)]"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? "Unmute music" : "Mute music"}
            className="btn-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--wall-muted)] hover:bg-[var(--fr-accent-soft)] hover:text-[var(--wall-ink)]"
          >
            {isMuted || volume <= 0 ? (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            ) : volume <= 0.5 ? (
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
            onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
            aria-label="Music volume"
            title={`Volume: ${displayedVolPct}%`}
            className="mx-0.5 h-1 w-14 cursor-pointer accent-[var(--wall-ink)]"
          />
          <button
            type="button"
            onClick={() => setIsTracklistOpen((prev) => !prev)}
            aria-label="Toggle album tracklist"
            aria-expanded={isTracklistOpen}
            className={`btn-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors ${
              isTracklistOpen
                ? "bg-[var(--fr-accent-soft)] text-[var(--wall-ink)]"
                : "text-[var(--wall-muted)] hover:bg-[var(--fr-accent-soft)] hover:text-[var(--wall-ink)]"
            }`}
          >
            <ListMusic className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrubbable progress bar */}
      <div
        role="slider"
        tabIndex={0}
        aria-label="Music playback progress"
        aria-valuemin={0}
        aria-valuemax={Math.max(1, Math.floor(duration))}
        aria-valuenow={Math.floor(currentTime)}
        onClick={handleProgressClick}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            const curFrac = duration > 0 ? currentTime / duration : 0;
            onSeekFraction(Math.min(1, curFrac + 0.05));
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            const curFrac = duration > 0 ? currentTime / duration : 0;
            onSeekFraction(Math.max(0, curFrac - 0.05));
          }
        }}
        className="h-1.5 w-full cursor-pointer bg-[var(--fr-border)]"
      >
        <div
          className="h-full transition-[width] duration-300"
          style={{
            width: `${progressPct}%`,
            backgroundColor: record.theme.accentPrimary,
          }}
        />
      </div>

      {/* Portfolio liner-note section pills */}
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
