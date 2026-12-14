import "server-only";

import { unstable_cache } from "next/cache";
import https from "node:https";

export function getPostHogApiOrigin(): string {
  const explicit = process.env.POSTHOG_API_HOST?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const clientHost = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "";
  return clientHost.includes("eu.")
    ? "https://eu.posthog.com"
    : "https://us.posthog.com";
}

export function getPostHogCredentials(): {
  apiKey: string;
  projectId: string;
  origin: string;
} | null {
  const apiKey = process.env.POSTHOG_PERSONAL_API_KEY?.trim();
  const projectId = process.env.POSTHOG_PROJECT_ID?.trim();
  if (!apiKey || !projectId) return null;

  return {
    apiKey,
    projectId,
    origin: getPostHogApiOrigin(),
  };
}

function postHogQueryRequest(
  origin: string,
  projectId: string,
  apiKey: string,
  query: string,
): Promise<unknown[] | null> {
  return new Promise((resolve) => {
    const url = new URL(
      `/api/projects/${encodeURIComponent(projectId)}/query/`,
      origin,
    );
    const body = JSON.stringify({
      query: {
        kind: "HogQLQuery",
        query,
      },
    });

    // Force IPv4 so macOS/Node Happy Eyeballs does not stall on unreachable IPv6 hops.
    const req = https.request(
      {
        hostname: url.hostname,
        port: url.port ? Number(url.port) : 443,
        path: `${url.pathname}${url.search}`,
        method: "POST",
        family: 4,
        timeout: 12_000,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
          "Content-Length": Buffer.byteLength(body),
        },
      },
      (res) => {
        let raw = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          raw += chunk;
        });
        res.on("end", () => {
          if (!res.statusCode || res.statusCode < 200 || res.statusCode >= 300) {
            console.warn("PostHog query failed:", res.statusCode ?? "unknown");
            resolve(null);
            return;
          }
          try {
            const payload = JSON.parse(raw) as { results?: unknown };
            resolve(Array.isArray(payload.results) ? payload.results : null);
          } catch {
            console.warn("PostHog query returned invalid JSON");
            resolve(null);
          }
        });
      },
    );

    req.on("timeout", () => {
      req.destroy(new Error("PostHog query timed out"));
    });

    req.on("error", (err) => {
      console.warn("PostHog query error:", err.message);
      resolve(null);
    });

    req.write(body);
    req.end();
  });
}

export async function runHogQLQuery<T extends unknown[]>(
  query: string,
  revalidate = 900,
): Promise<T[] | null> {
  const creds = getPostHogCredentials();
  if (!creds) return null;

  const cached = unstable_cache(
    async () =>
      postHogQueryRequest(creds.origin, creds.projectId, creds.apiKey, query),
    ["posthog-hogql", creds.projectId, query],
    { revalidate },
  );

  return (await cached()) as T[] | null;
}
