import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getListeningAlbum, LISTENING } from "@/data/listening";
import type { RecordSlug } from "@/data/records";

interface DeezerTrackPayload {
  title?: string;
  preview?: string;
  duration?: number;
}

interface DeezerAlbumTracksResponse {
  data?: DeezerTrackPayload[];
}

function normalizeTitle(title: string): string {
  return title
    .replace(" (Live from Madison Square Garden, New York, 07.11.22)", " (Live)")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function isValidRecordSlug(value: string | null): value is RecordSlug {
  return value !== null && LISTENING.some((album) => album.recordSlug === value);
}

function findLocalAudioFile(slug: RecordSlug, trackNumber: number): string | null {
  const dir = path.join(process.cwd(), "public", "audio", slug);
  const candidates = [
    `${String(trackNumber).padStart(2, "0")}.mp3`,
    `${trackNumber}.mp3`,
    `${String(trackNumber).padStart(2, "0")}.m4a`,
    `${trackNumber}.m4a`,
  ];
  for (const name of candidates) {
    const full = path.join(dir, name);
    try {
      if (fs.existsSync(full)) {
        return `/audio/${slug}/${name}`;
      }
    } catch {
      // Ignore filesystem permission issues
    }
  }
  return null;
}

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug");
  if (!isValidRecordSlug(slug)) {
    return NextResponse.json(
      { error: "Invalid or missing record slug." },
      { status: 400 },
    );
  }

  const album = getListeningAlbum(slug);
  const localPaths = album.tracks.map((track) =>
    findLocalAudioFile(slug, track.number),
  );
  const hasAnyLocal = localPaths.some(Boolean);

  let upstreamTracks: DeezerTrackPayload[] = [];
  let degraded = false;

  if (!hasAnyLocal || localPaths.some((p) => !p)) {
    try {
      const upstreamRes = await fetch(
        `https://api.deezer.com/album/${album.deezerAlbumId}/tracks?limit=100`,
        {
          signal: AbortSignal.timeout(5000),
          next: { revalidate: 600 },
        },
      );
      if (upstreamRes.ok) {
        const payload = (await upstreamRes.json()) as DeezerAlbumTracksResponse;
        upstreamTracks = Array.isArray(payload.data) ? payload.data : [];
      } else {
        degraded = !hasAnyLocal;
      }
    } catch {
      degraded = !hasAnyLocal;
    }
  }

  const tracks = album.tracks.map((track, idx) => {
    const localUrl = localPaths[idx];
    if (localUrl) {
      return {
        ...track,
        previewUrl: localUrl,
        isLocal: true,
      };
    }

    const byIndex = upstreamTracks[idx];
    const targetNorm = normalizeTitle(track.title);
    const byTitle =
      byIndex && normalizeTitle(byIndex.title ?? "") === targetNorm
        ? byIndex
        : upstreamTracks.find((t) => normalizeTitle(t.title ?? "") === targetNorm) ??
          byIndex;

    const previewUrl =
      typeof byTitle?.preview === "string" && byTitle.preview.length > 0
        ? byTitle.preview
        : null;

    return {
      ...track,
      previewUrl,
      isLocal: false,
    };
  });

  if (!hasAnyLocal && upstreamTracks.length === 0) {
    degraded = true;
  }

  return NextResponse.json(
    {
      albumId: album.id,
      recordSlug: album.recordSlug,
      title: album.title,
      artist: album.artist,
      coverSrc: album.coverSrc,
      tracks,
      degraded,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=600, stale-while-revalidate=300",
      },
    },
  );
}
