import { projectsConfig } from "@/config/projects";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
};

const FETCH_TIMEOUT_MS = 4500;
const FALLBACK_IMAGE_PATH = path.join(
  process.cwd(),
  "public/images/og/home.png",
);

function extractMetaImageUrl(html: string, baseUrl: string): string | null {
  const metaTags = html.match(/<meta\s+[^>]*>/gi) ?? [];
  const candidates = ["og:image", "og:image:url", "twitter:image", "twitter:image:src"];

  for (const key of candidates) {
    for (const tag of metaTags) {
      const propMatch = tag.match(
        /(?:property|name)=["']([^"']+)["']/i,
      );
      if (propMatch?.[1]?.toLowerCase() !== key) continue;

      const contentMatch = tag.match(/content=["']([^"']+)["']/i);
      const raw = contentMatch?.[1]?.trim().replaceAll("&amp;", "&");
      if (!raw) continue;

      try {
        return new URL(raw, baseUrl).toString();
      } catch {
        continue;
      }
    }
  }

  return null;
}

function getGithubOgUrl(githubUrl?: string): string | null {
  if (!githubUrl) return null;
  try {
    const parsed = new URL(githubUrl);
    if (parsed.hostname !== "github.com") return null;
    const [owner, repo] = parsed.pathname.split("/").filter(Boolean);
    if (!owner || !repo) return null;
    return `https://opengraph.githubassets.com/1/${owner}/${repo}`;
  } catch {
    return null;
  }
}

async function fetchWithTimeout(url: string, accept: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: accept,
        "User-Agent": "Mozilla/5.0 (compatible; PortfolioOGFetcher/1.0)",
      },
      next: { revalidate: 86400 },
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function resolveImageUrl(liveUrl?: string, githubUrl?: string): Promise<string | null> {
  if (liveUrl) {
    try {
      const res = await fetchWithTimeout(liveUrl, "text/html,application/xhtml+xml");
      if (res.ok) {
        const html = await res.text();
        const metaImage = extractMetaImageUrl(html, res.url || liveUrl);
        if (metaImage) return metaImage;
      }
    } catch {
      // Fall through to GitHub Open Graph image or local fallback.
    }
  }

  return getGithubOgUrl(githubUrl);
}

async function serveFallbackImage() {
  const bytes = await readFile(FALLBACK_IMAGE_PATH);
  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      ...CACHE_HEADERS,
    },
  });
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const project = projectsConfig.find(
    (item) => item.id === id && item.enabled !== false,
  );

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const imageUrl = await resolveImageUrl(project.liveUrl, project.githubUrl);

  if (imageUrl) {
    try {
      const imgRes = await fetchWithTimeout(imageUrl, "image/*");
      const contentType = imgRes.headers.get("content-type") ?? "";
      if (imgRes.ok && contentType.startsWith("image/")) {
        const buffer = await imgRes.arrayBuffer();
        return new NextResponse(buffer, {
          status: 200,
          headers: {
            "Content-Type": contentType,
            ...CACHE_HEADERS,
          },
        });
      }
    } catch {
      // Fall back to local OG card below.
    }
  }

  return serveFallbackImage();
}
