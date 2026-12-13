import "server-only";

import { visitorCountConfig } from "@/config/visitor-count";
import { getPostHogCredentials, runHogQLQuery } from "@/lib/posthog-query";

export async function getVisitorCount(): Promise<number> {
  const { baseline } = visitorCountConfig;
  if (!getPostHogCredentials()) return baseline;

  try {
    const rows = await runHogQLQuery<[unknown]>(`
      SELECT uniqExact(person_id)
      FROM events
      WHERE event = '$pageview'
    `);

    const raw = rows?.[0]?.[0];
    const visitors =
      typeof raw === "number"
        ? raw
        : typeof raw === "string" && /^\d+$/.test(raw)
          ? Number(raw)
          : null;

    if (
      visitors === null ||
      !Number.isSafeInteger(visitors) ||
      visitors < 0 ||
      !Number.isSafeInteger(baseline + visitors)
    ) {
      return baseline;
    }

    return baseline + visitors;
  } catch (error) {
    console.error(
      "Visitor count request failed:",
      error instanceof Error ? error.name : "Unknown error",
    );
    return baseline;
  }
}
