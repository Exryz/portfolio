"use client";

import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import type { CaseStudySlug } from "@/data/case-studies";
import { BackToWallLink } from "./BackToWallLink";
import { ProjectSleeve } from "./ProjectSleeve";
import { useOptionalRoomAudio } from "./RoomAudioProvider";

interface SandboxNowPlayingStripProps {
  slug: CaseStudySlug;
  name: string;
  catalogNo: string;
}

export function SandboxNowPlayingStrip({
  slug,
  name,
  catalogNo,
}: SandboxNowPlayingStripProps) {
  const room = useOptionalRoomAudio();
  const isSpinningSession = Boolean(room?.hasActivated && room.isPlaying);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--c-border)] bg-[var(--surface)] px-3.5 py-2.5 shadow-xs">
      <div className="flex min-w-0 items-center gap-3">
        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-[4px] ring-1 ring-[var(--c-border)]">
          <ProjectSleeve
            slug={slug}
            name={name}
            catalogNo={catalogNo}
            size="sm"
            className="h-full w-full"
          />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--fr-accent)]"
              aria-hidden="true"
            />
            <span className="truncate font-mono-code text-[12.5px] font-semibold text-[var(--ink)]">
              {name}
            </span>
            <span className="hidden font-mono-code text-[11px] text-[var(--muted)] sm:inline">
              {catalogNo}
            </span>
          </div>
          <p className="truncate font-mono-code text-[11px] text-[var(--muted)]">
            {isSpinningSession && room
              ? `Side B · Live sandbox · Playing: ${room.album.shortTitle} — ${room.currentSong.title}`
              : "Side B · Live sandbox"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/projects/${slug}`}
          className="btn-press inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--c-border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--fr-accent)]"
        >
          <BookOpen className="h-3.5 w-3.5 text-[var(--fr-accent)]" aria-hidden="true" />
          <span>Liner notes</span>
        </Link>
        <BackToWallLink
          fallbackSlug={slug}
          className="btn-press inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--ink)] px-3 text-xs font-medium text-[var(--bg)] hover:opacity-90"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to the wall</span>
        </BackToWallLink>
      </div>
    </div>
  );
}
