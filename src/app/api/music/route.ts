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

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug");
  if (!isValidRecordSlug(slug)) {
    return NextResponse.json(
      { error: "Invalid or missing record slug." },
      { status: 400 },
    );
  }

  const album = getListeningAlbum(slug);
  let upstreamTracks: DeezerTrackPayload[] = [];
  let degraded = false;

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
      degraded = true;
    }
  } catch {
    degraded = true;
  }

  const tracks = album.tracks.map((track, idx) => {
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
    };
  });

  if (upstreamTracks.length === 0) {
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
