import "server-only";

import { insightsConfig } from "@/config/insights";
import type {
  InsightPoint,
  InsightReport,
  InsightSummary,
} from "@/config/types";
import { getPostHogCredentials, runHogQLQuery } from "@/lib/posthog-query";

const DAY_MS = 86_400_000;

function toSafeCount(value: unknown): number | null {
  if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0) {
    return value;
  }
  if (typeof value === "string" && /^\d+$/.test(value)) {
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) ? parsed : null;
  }
  return null;
}

const EMPTY_SUMMARY: InsightSummary = {
  visitors: 0,
  sessions: 0,
  pageviews: 0,
  averageEngagedSeconds: null,
};

export async function getInsights(): Promise<InsightReport | null> {
  if (!getPostHogCredentials()) return null;

  const today = new Date().toISOString().slice(0, 10);
  const end = Date.parse(`${today}T00:00:00Z`);
  const dates = Array.from({ length: insightsConfig.days }, (_, index) =>
    new Date(end - (insightsConfig.days - 1 - index) * DAY_MS)
      .toISOString()
      .slice(0, 10),
  );
  const prevStart = new Date(end - (insightsConfig.days * 2 - 1) * DAY_MS)
    .toISOString()
    .slice(0, 10);
  const tomorrow = new Date(end + DAY_MS).toISOString().slice(0, 10);

  try {
    const [dailyRows, summaryRows] = await Promise.all([
      runHogQLQuery<[string, unknown, unknown]>(`
        SELECT
          formatDateTime(toDate(timestamp), '%Y-%m-%d') AS day,
          uniqExact(person_id) AS visitors,
          count() AS pageviews
        FROM events
        WHERE event = '$pageview'
          AND timestamp >= toDateTime('${dates[0]} 00:00:00', 'UTC')
          AND timestamp < toDateTime('${tomorrow} 00:00:00', 'UTC')
        GROUP BY day
        ORDER BY day ASC
      `),
      runHogQLQuery<[string, unknown, unknown, unknown]>(`
        SELECT
          if(timestamp >= toDateTime('${dates[0]} 00:00:00', 'UTC'), 'current', 'previous') AS period,
          uniqExact(person_id) AS visitors,
          uniqExact(properties.$session_id) AS sessions,
          count() AS pageviews
        FROM events
        WHERE event = '$pageview'
          AND timestamp >= toDateTime('${prevStart} 00:00:00', 'UTC')
          AND timestamp < toDateTime('${tomorrow} 00:00:00', 'UTC')
        GROUP BY period
      `),
    ]);

    if (!dailyRows || !summaryRows) return null;

    const byDate = new Map<string, { visitors: number; pageviews: number }>();
    for (const [day, rawVisitors, rawPageviews] of dailyRows) {
      const visitors = toSafeCount(rawVisitors);
      const pageviews = toSafeCount(rawPageviews);
      if (typeof day === "string" && visitors !== null && pageviews !== null) {
        byDate.set(day, { visitors, pageviews });
      }
    }

    const points: InsightPoint[] = dates.map((date) => {
      const entry = byDate.get(date);
      return {
        date,
        visitors: entry?.visitors ?? 0,
        pageviews: entry?.pageviews ?? 0,
      };
    });

    let summary: InsightSummary = { ...EMPTY_SUMMARY };
    let previous: InsightSummary = { ...EMPTY_SUMMARY };

    for (const [period, rawVisitors, rawSessions, rawPageviews] of summaryRows) {
      const visitors = toSafeCount(rawVisitors) ?? 0;
      const sessions = toSafeCount(rawSessions) ?? 0;
      const pageviews = toSafeCount(rawPageviews) ?? 0;
      const parsed: InsightSummary = {
        visitors,
        sessions,
        pageviews,
        averageEngagedSeconds: null,
      };
      if (period === "current") summary = parsed;
      else if (period === "previous") previous = parsed;
    }

    return { points, summary, previous };
  } catch (error) {
    const cause =
      error instanceof Error && error.cause instanceof Error
        ? ((error.cause as NodeJS.ErrnoException).code ?? error.cause.name)
        : null;
    console.error(
      "Insights request failed:",
      error instanceof Error ? error.name : "Unknown error",
      cause ?? "",
    );
    return null;
  }
}
