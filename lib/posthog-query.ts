import "server-only";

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

export async function runHogQLQuery<T extends unknown[]>(
  query: string,
  revalidate = 900,
): Promise<T[] | null> {
  const creds = getPostHogCredentials();
  if (!creds) return null;

  const response = await fetch(
    `${creds.origin}/api/projects/${encodeURIComponent(creds.projectId)}/query/`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${creds.apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query: {
          kind: "HogQLQuery",
          query,
        },
      }),
      cache: "force-cache",
      next: { revalidate },
      signal: AbortSignal.timeout(5000),
    },
  );

  if (!response.ok) {
    console.error("PostHog query failed:", response.status);
    return null;
  }

  const payload = (await response.json()) as { results?: unknown };
  if (!Array.isArray(payload.results)) {
    return null;
  }

  return payload.results as T[];
}
