import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/music/route";

function makeGetRequest(url: string): NextRequest {
  return new NextRequest(url);
}

describe("/api/music route handler", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("rejects missing or unknown record slugs with HTTP 400", async () => {
    const missing = await GET(makeGetRequest("http://localhost:3000/api/music"));
    expect(missing.status).toBe(400);

    const unknown = await GET(
      makeGetRequest("http://localhost:3000/api/music?slug=unknown-record"),
    );
    expect(unknown.status).toBe(400);
  });

  it("returns full album tracklist with upstream preview URLs on valid slug", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            data: [
              { title: "FIRESTARTER", preview: "https://cdn.example/1.mp3" },
              { title: "WATCH ME", preview: "https://cdn.example/2.mp3" },
              { title: "NEVER GOING BACK", preview: "https://cdn.example/3.mp3" },
              { title: "GIRLS", preview: "https://cdn.example/4.mp3" },
            ],
          }),
          { status: 200 },
        ),
      ),
    );

    const res = await GET(
      makeGetRequest("http://localhost:3000/api/music?slug=msc-nu-laguna"),
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("s-maxage=600");

    const data = (await res.json()) as {
      artist: string;
      degraded: boolean;
      tracks: Array<{ title: string; previewUrl: string | null }>;
    };
    expect(data.artist).toBe("K/DA");
    expect(data.degraded).toBe(false);
    expect(data.tracks).toHaveLength(4);
    expect(data.tracks[0]?.previewUrl).toBe("https://cdn.example/1.mp3");
    expect(data.tracks[3]?.title).toBe("GIRLS");
  });

  it("degrades cleanly to static album metadata if upstream Deezer fetch fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network offline")));

    const res = await GET(
      makeGetRequest("http://localhost:3000/api/music?slug=nu-laguna"),
    );
    expect(res.status).toBe(200);

    const data = (await res.json()) as {
      artist: string;
      degraded: boolean;
      tracks: Array<{ title: string; previewUrl: string | null }>;
    };
    expect(data.artist).toBe("Evan Call");
    expect(data.degraded).toBe(true);
    expect(data.tracks).toHaveLength(70);
    expect(data.tracks[0]?.previewUrl).toBeNull();
  });
});
