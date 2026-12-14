import { albumsConfig } from "@/config/songs";
import { NextResponse } from "next/server";

const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
};

const FETCH_TIMEOUT_MS = 4500;

interface ITunesResult {
  artworkUrl100?: string;
  previewUrl?: string;
}

async function searchITunes(
  term: string,
  entity: "album" | "song",
): Promise<ITunesResult | null> {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=${entity}&limit=1`;

  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { Accept: "application/json" },
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;

    const payload = (await res.json()) as { results?: ITunesResult[] };
    return payload.results?.[0] ?? null;
  } catch {
    return null;
  }
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const album = albumsConfig.find(
    (item) => item.id === id && item.enabled !== false,
  );
  if (!album) {
    return NextResponse.json({ error: "Album not found" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") ?? "cover";
  const trackId = searchParams.get("track");

  let targetUrl: string | undefined;

  if (type === "audio") {
    const track =
      album.tracks.find((t) => t.id === trackId) ?? album.tracks[0];
    if (!track) {
      return NextResponse.json({ error: "Track not found" }, { status: 404 });
    }
    const match = await searchITunes(`${album.artist} ${track.title}`, "song");
    targetUrl = match?.previewUrl;
  } else {
    const albumMatch = await searchITunes(
      `${album.artist} ${album.title}`,
      "album",
    );
    const fallbackMatch = albumMatch?.artworkUrl100
      ? albumMatch
      : album.tracks[0]
        ? await searchITunes(`${album.artist} ${album.tracks[0].title}`, "song")
        : null;
    targetUrl = fallbackMatch?.artworkUrl100?.replace("100x100bb", "600x600bb");
  }

  if (!targetUrl) {
    return NextResponse.json({ error: "Media unavailable" }, { status: 404 });
  }

  try {
    const mediaRes = await fetch(targetUrl, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      next: { revalidate: 86400 },
    });

    const contentType = mediaRes.headers.get("content-type") ?? "";
    const validType =
      type === "audio"
        ? contentType.startsWith("audio/") || contentType.includes("mp4")
        : contentType.startsWith("image/");

    if (!mediaRes.ok || !validType) {
      return NextResponse.json({ error: "Upstream media error" }, { status: 502 });
    }

    const buffer = await mediaRes.arrayBuffer();
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        ...CACHE_HEADERS,
      },
    });
  } catch {
    return NextResponse.json({ error: "Media fetch failed" }, { status: 504 });
  }
}
