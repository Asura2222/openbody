import { timingSafeEqual } from "node:crypto";

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";

import { readSnapshot } from "./store";
import type { DailyMetric, MetricKey, Snapshot } from "./types";

export const MCP_SERVER_NAME = "openbody";
export const MCP_SERVER_VERSION = "0.1.0";

/**
 * Instructions sent to MCP clients during initialize. Kept short because many
 * clients surface this as the model's system-level guidance for the server.
 */
export const MCP_INSTRUCTIONS = [
  "OpenBody exposes read-only personal wearable data from your own strap: recovery, sleep, HRV,",
  "resting heart rate, respiratory rate, SpO2, skin temperature deviation, strain, stress,",
  "resilience, steps, active energy and workouts.",
  "All tools are read-only; never claim to change, sync or delete data.",
  "Present facts and trends from the returned data. Do not diagnose, treat, or give medical advice.",
  "Do not invent values or trends. If a metric is missing or null, say so rather than estimating it.",
  "Attribute the data to OpenBody, the user's own synced strap data — never to a brand name that is not in the payload.",
].join(" ");

const MAX_DAILY_ROWS = 400;
const MAX_SERIES_POINTS = 2000;
const MAX_SESSIONS = 400;
const MAX_WORKOUTS = 400;
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Maps MCP metric keys to the camelCase fields on DailyMetric. */
const METRIC_FIELD = {
  recovery: "recovery",
  sleep_total_min: "sleepTotalMin",
  hrv: "hrv",
  rhr: "rhr",
  resp_rate: "respRate",
  spo2: "spo2",
  strain: "strain",
  steps: "steps",
  active_kcal: "activeKcal",
} as const satisfies Record<MetricKey, keyof DailyMetric>;

const metricKeySchema = z.enum([
  "recovery",
  "sleep_total_min",
  "hrv",
  "rhr",
  "resp_rate",
  "spo2",
  "strain",
  "steps",
  "active_kcal",
]);

const freshnessSchema = z.object({
  lastSyncAt: z.string().nullable(),
  lastSampleAt: z.string().nullable(),
  days: z.number().int(),
  stale: z.boolean(),
});

const dailyMetricSchema = z.object({
  day: z.string(),
  recovery: z.number().nullable(),
  sleepTotalMin: z.number().nullable(),
  sleepNeedMin: z.number().nullable(),
  sleepEfficiency: z.number().nullable(),
  hrv: z.number().nullable(),
  rhr: z.number().nullable(),
  respRate: z.number().nullable(),
  spo2: z.number().nullable(),
  skinTemp: z.number().nullable(),
  strain: z.number().nullable(),
  stress: z.enum(["low", "moderate", "high"]).nullable(),
  resilience: z.enum(["low", "moderate", "high"]).nullable(),
  steps: z.number().nullable(),
  activeKcal: z.number().nullable(),
});

const sleepSessionSchema = z.object({
  id: z.string(),
  night: z.string(),
  start: z.string(),
  end: z.string(),
  totalMin: z.number(),
  efficiency: z.number(),
  deepMin: z.number(),
  remMin: z.number(),
  lightMin: z.number(),
  awakeMin: z.number(),
  rhr: z.number().nullable(),
  hrv: z.number().nullable(),
});

const workoutSchema = z.object({
  id: z.string(),
  sport: z.string(),
  start: z.string(),
  end: z.string(),
  strain: z.number(),
  avgHr: z.number(),
  maxHr: z.number(),
  kcal: z.number(),
  distanceM: z.number().nullable(),
});

const snapshotOutputSchema = z.object({
  source: z.literal("openbody"),
  timezone: z.string(),
  freshness: freshnessSchema,
  daily: z.array(dailyMetricSchema),
});

const seriesOutputSchema = z.object({
  metric: metricKeySchema,
  points: z.array(
    z.object({
      day: z.string(),
      value: z.number(),
    }),
  ),
});

const sleepSummaryOutputSchema = z.object({
  source: z.literal("openbody"),
  timezone: z.string(),
  days: z.number().int(),
  sessions: z.array(sleepSessionSchema),
  aggregate: z.object({
    sessions: z.number().int(),
    totalMinutes: z.number(),
    avgMinutes: z.number().nullable(),
    avgEfficiency: z.number().nullable(),
  }),
});

const workoutSummaryOutputSchema = z.object({
  source: z.literal("openbody"),
  timezone: z.string(),
  days: z.number().int(),
  workouts: z.array(workoutSchema),
  aggregate: z.object({
    count: z.number().int(),
    totalMinutes: z.number(),
    totalKcal: z.number(),
  }),
});

const freshnessOutputSchema = z.object({
  source: z.literal("openbody"),
  timezone: z.string(),
  freshness: freshnessSchema,
});

function expectedToken(): string {
  return process.env.OPENBODY_DEV_TOKEN ?? "";
}

function unauthorizedResponse(): Response {
  return new Response(
    JSON.stringify({
      jsonrpc: "2.0",
      error: { code: -32001, message: "Unauthorized" },
      id: null,
    }),
    {
      status: 401,
      headers: {
        "content-type": "application/json",
        "www-authenticate": "Bearer",
      },
    },
  );
}

function jsonRpcError(
  status: number,
  code: number,
  message: string,
  headers: Record<string, string> = {},
): Response {
  return new Response(
    JSON.stringify({
      jsonrpc: "2.0",
      error: { code, message },
      id: null,
    }),
    {
      status,
      headers: {
        "content-type": "application/json",
        ...headers,
      },
    },
  );
}

/** Constant-time Bearer token check against OPENBODY_DEV_TOKEN (or the dev default). */
export function isAuthorized(request: Request): boolean {
  const header = request.headers.get("authorization");
  if (!header) return false;

  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!match) return false;

  const provided = Buffer.from(match[1], "utf8");
  const expected = Buffer.from(expectedToken(), "utf8");
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function byKey<T>(rows: readonly T[], key: (row: T) => string): T[] {
  return [...rows].sort((a, b) => key(a).localeCompare(key(b)));
}

function sortedDaily(snapshot: Snapshot): DailyMetric[] {
  return byKey(snapshot.daily, (row) => row.day);
}

function workoutMinutes(start: string, end: string): number {
  const startMs = Date.parse(start);
  const endMs = Date.parse(end);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
    return 0;
  }
  return (endMs - startMs) / 60_000;
}

function toolResult<T extends object>(payload: T) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(payload) }],
    structuredContent: payload as unknown as Record<string, unknown>,
  };
}

async function buildSnapshot(days: number) {
  const snapshot = await readSnapshot();
  const daily = sortedDaily(snapshot).slice(-Math.min(days, MAX_DAILY_ROWS));

  return {
    source: "openbody" as const,
    timezone: snapshot.timezone,
    freshness: snapshot.freshness,
    daily,
  };
}

async function buildMetricSeries(args: {
  metric: MetricKey;
  days: number;
  from_day?: string;
  to_day?: string;
  limit: number;
}) {
  const snapshot = await readSnapshot();
  const field = METRIC_FIELD[args.metric];

  let rows = sortedDaily(snapshot);

  if (args.from_day || args.to_day) {
    if (args.from_day) {
      const from = args.from_day;
      rows = rows.filter((row) => row.day >= from);
    }
    if (args.to_day) {
      const to = args.to_day;
      rows = rows.filter((row) => row.day <= to);
    }
  } else {
    rows = rows.slice(-Math.min(args.days, MAX_DAILY_ROWS));
  }

  const points = rows
    .map((row) => ({ day: row.day, value: row[field] }))
    .filter(
      (point): point is { day: string; value: number } =>
        typeof point.value === "number" && Number.isFinite(point.value),
    )
    .slice(-Math.min(args.limit, MAX_SERIES_POINTS));

  return { metric: args.metric, points };
}

async function buildSleepSummary(days: number) {
  const snapshot = await readSnapshot();
  const sessions = byKey(snapshot.sleep, (session) => session.night).slice(
    -Math.min(days, MAX_SESSIONS),
  );

  const totalMinutes = round1(sessions.reduce((sum, session) => sum + session.totalMin, 0));
  const avgMinutes = sessions.length ? round1(totalMinutes / sessions.length) : null;
  const avgEfficiency = sessions.length
    ? round1(sessions.reduce((sum, session) => sum + session.efficiency, 0) / sessions.length)
    : null;

  return {
    source: "openbody" as const,
    timezone: snapshot.timezone,
    days,
    sessions,
    aggregate: {
      sessions: sessions.length,
      totalMinutes,
      avgMinutes,
      avgEfficiency,
    },
  };
}

async function buildWorkoutSummary(days: number) {
  const snapshot = await readSnapshot();
  const workouts = byKey(snapshot.workouts, (workout) => workout.start).slice(
    -Math.min(days, MAX_WORKOUTS),
  );

  const totalMinutes = round1(
    workouts.reduce((sum, workout) => sum + workoutMinutes(workout.start, workout.end), 0),
  );
  const totalKcal = round1(workouts.reduce((sum, workout) => sum + workout.kcal, 0));

  return {
    source: "openbody" as const,
    timezone: snapshot.timezone,
    days,
    workouts,
    aggregate: {
      count: workouts.length,
      totalMinutes,
      totalKcal,
    },
  };
}

async function buildFreshness() {
  const snapshot = await readSnapshot();
  return {
    source: "openbody" as const,
    timezone: snapshot.timezone,
    freshness: snapshot.freshness,
  };
}

const readOnlyAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

/** Creates a configured OpenBody MCP server. One instance per HTTP request (stateless). */
export function createOpenBodyMcpServer(): McpServer {
  const server = new McpServer(
    {
      name: MCP_SERVER_NAME,
      version: MCP_SERVER_VERSION,
      title: "OpenBody",
      description: "Read-only personal wearable health data from OpenBody.",
    },
    { instructions: MCP_INSTRUCTIONS },
  );

  server.registerTool(
    "get_health_snapshot",
    {
      title: "Get health snapshot",
      description:
        "Read the daily health snapshot for the most recent N recorded days. " +
        "Returns recovery, sleep, HRV, resting heart rate, respiratory rate, SpO2, " +
        "skin temperature, strain, stress, resilience, steps and active calories per day, " +
        "plus source, timezone and data freshness. Read-only. Defaults to 14 days; max 120.",
      inputSchema: z.object({
        days: z
          .number()
          .int()
          .min(1)
          .max(120)
          .default(14)
          .describe("Number of most recent recorded days to return (1-120, default 14)."),
      }),
      outputSchema: snapshotOutputSchema,
      annotations: { title: "Get health snapshot", ...readOnlyAnnotations },
    },
    async ({ days }) => toolResult(await buildSnapshot(days)),
  );

  server.registerTool(
    "get_metric_series",
    {
      title: "Get metric series",
      description:
        "Read one daily metric as { day, value } points. Missing days are omitted. " +
        "Metrics: recovery, sleep_total_min (minutes), hrv (ms), rhr (bpm), resp_rate " +
        "(breaths/min), spo2 (percent), strain, steps, active_kcal. " +
        "Use from_day/to_day (YYYY-MM-DD) for an explicit range, otherwise the most recent " +
        "`days` recorded days are used. `limit` caps the number of returned points. Read-only.",
      inputSchema: z.object({
        metric: metricKeySchema.describe("Metric key to read."),
        days: z
          .number()
          .int()
          .min(1)
          .max(4000)
          .default(90)
          .describe("Most recent recorded days to use when no from_day/to_day is given."),
        from_day: z
          .string()
          .regex(DAY_PATTERN, "Expected YYYY-MM-DD")
          .optional()
          .describe("Inclusive start day (YYYY-MM-DD), overrides `days`."),
        to_day: z
          .string()
          .regex(DAY_PATTERN, "Expected YYYY-MM-DD")
          .optional()
          .describe("Inclusive end day (YYYY-MM-DD), overrides `days`."),
        limit: z
          .number()
          .int()
          .min(1)
          .max(2000)
          .default(500)
          .describe("Maximum number of points to return (1-2000, default 500)."),
      }),
      outputSchema: seriesOutputSchema,
      annotations: { title: "Get metric series", ...readOnlyAnnotations },
    },
    async (args) => toolResult(await buildMetricSeries(args)),
  );

  server.registerTool(
    "get_sleep_summary",
    {
      title: "Get sleep summary",
      description:
        "Summarize sleep sessions for the most recent N recorded nights, including bedtime, " +
        "wake time, total minutes, efficiency and sleep stages. Also returns aggregate session " +
        "count, total minutes, average minutes and average efficiency. Read-only. " +
        "Defaults to 30 nights.",
      inputSchema: z.object({
        days: z
          .number()
          .int()
          .min(1)
          .max(4000)
          .default(30)
          .describe("Number of most recent recorded nights to include (default 30)."),
      }),
      outputSchema: sleepSummaryOutputSchema,
      annotations: { title: "Get sleep summary", ...readOnlyAnnotations },
    },
    async ({ days }) => toolResult(await buildSleepSummary(days)),
  );

  server.registerTool(
    "get_workout_summary",
    {
      title: "Get workout summary",
      description:
        "Summarize workouts for the most recent N recorded workouts, including sport, start/end, " +
        "strain, heart rate, calories and distance. Also returns aggregate count, total minutes " +
        "and total active calories. Read-only. Defaults to 90 workouts.",
      inputSchema: z.object({
        days: z
          .number()
          .int()
          .min(1)
          .max(4000)
          .default(90)
          .describe("Number of most recent recorded workouts to include (default 90)."),
      }),
      outputSchema: workoutSummaryOutputSchema,
      annotations: { title: "Get workout summary", ...readOnlyAnnotations },
    },
    async ({ days }) => toolResult(await buildWorkoutSummary(days)),
  );

  server.registerTool(
    "get_data_freshness",
    {
      title: "Get data freshness",
      description:
        "Report when OpenBody last synced and last received samples, the timezone, and whether the " +
        "data is stale. Read-only.",
      inputSchema: z.object({}),
      outputSchema: freshnessOutputSchema,
      annotations: { title: "Get data freshness", ...readOnlyAnnotations },
    },
    async () => toolResult(await buildFreshness()),
  );

  return server;
}

/**
 * Stateless Streamable HTTP handler. Next.js route handlers receive a standard
 * Request, so the web-standard transport is used directly (no Express adapter).
 * A fresh server + transport pair is required per request in stateless mode.
 */
const RATE_LIMIT_PER_MINUTE = 120;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimitKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || "unknown";
  const token = (request.headers.get("authorization") ?? "").slice(-10);
  return `${ip}:${token}`;
}

function isRateLimited(request: Request): boolean {
  const now = Date.now();
  const key = rateLimitKey(request);
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
    if (rateBuckets.size > 2_000) {
      for (const [entry, value] of rateBuckets) {
        if (value.resetAt <= now) rateBuckets.delete(entry);
      }
    }
    return false;
  }
  bucket.count += 1;
  return bucket.count > RATE_LIMIT_PER_MINUTE;
}

export async function handleMcpRequest(request: Request): Promise<Response> {
  if (!isAuthorized(request)) {
    return unauthorizedResponse();
  }

  if (isRateLimited(request)) {
    return jsonRpcError(429, -32002, "Too many requests. Try again in a minute.", {
      "retry-after": "60",
    });
  }

  if (request.method !== "POST") {
    return jsonRpcError(
      405,
      -32000,
      "Method not allowed. This stateless MCP endpoint accepts POST only.",
      { allow: "POST" },
    );
  }

  const server = createOpenBodyMcpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  try {
    await server.connect(transport);
    const response = await transport.handleRequest(request);
    response.headers.set("cache-control", "no-store");
    return response;
  } catch (error) {
    console.error("[openbody/mcp] request failed:", error);
    return jsonRpcError(500, -32603, "Internal server error");
  } finally {
    try {
      await server.close();
    } catch {
      // The transport may already be closed after an error; nothing to clean up.
    }
  }
}
