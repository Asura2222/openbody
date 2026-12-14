import { z } from "zod";

import { tokenMatches } from "@/lib/authz";
import { mergeSnapshot } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const stress = z.enum(["low", "moderate", "high"]);

const dailySchema = z.object({
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  recovery: z.number().min(0).max(100).nullable(),
  sleepTotalMin: z.number().int().min(0).max(1440).nullable(),
  sleepNeedMin: z.number().int().min(0).max(1440).nullable(),
  sleepEfficiency: z.number().min(0).max(100).nullable(),
  hrv: z.number().min(0).max(500).nullable(),
  rhr: z.number().min(20).max(220).nullable(),
  respRate: z.number().min(0).max(60).nullable(),
  spo2: z.number().min(50).max(100).nullable(),
  skinTemp: z.number().min(-10).max(10).nullable(),
  strain: z.number().min(0).max(30).nullable(),
  stress: stress.nullable(),
  resilience: stress.nullable(),
  steps: z.number().int().min(0).max(200000).nullable(),
  activeKcal: z.number().int().min(0).max(20000).nullable(),
});

const sleepSchema = z.object({
  id: z.string().min(1).max(120),
  night: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  start: z.string().min(1),
  end: z.string().min(1),
  totalMin: z.number().int().min(0).max(1440),
  efficiency: z.number().min(0).max(100),
  deepMin: z.number().int().min(0).max(1440),
  remMin: z.number().int().min(0).max(1440),
  lightMin: z.number().int().min(0).max(1440),
  awakeMin: z.number().int().min(0).max(1440),
  rhr: z.number().min(20).max(220).nullable(),
  hrv: z.number().min(0).max(500).nullable(),
});

const workoutSchema = z.object({
  id: z.string().min(1).max(120),
  sport: z.string().min(1).max(80),
  start: z.string().min(1),
  end: z.string().min(1),
  strain: z.number().min(0).max(30),
  avgHr: z.number().min(20).max(240),
  maxHr: z.number().min(20).max(240),
  kcal: z.number().int().min(0).max(20000),
  distanceM: z.number().min(0).max(500000).nullable(),
});

const ingestSchema = z.object({
  daily: z.array(dailySchema).max(400).optional(),
  sleep: z.array(sleepSchema).max(400).optional(),
  workouts: z.array(workoutSchema).max(400).optional(),
  timezone: z.string().min(1).max(80).optional(),
});

const MAX_BODY_BYTES = 1_000_000;

export async function POST(request: Request) {
  const expected = process.env.OPENBODY_SYNC_TOKEN ?? "";
  const header = request.headers.get("authorization") ?? "";
  const token = header.replace(/^Bearer\s+/i, "").trim();

  if (!tokenMatches(token, expected)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return Response.json({ error: "payload_too_large" }, { status: 413 });
  }

  const json = await request.json().catch(() => null);
  const parsed = ingestSchema.safeParse(json);

  if (!parsed.success) {
    return Response.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const { inserted } = await mergeSnapshot(parsed.data);
    return Response.json(
      { ok: true, inserted },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    if (String(error).includes("rate_limited")) {
      return Response.json(
        { error: "rate_limited", retryAfterSeconds: 30 },
        { status: 429, headers: { "retry-after": "30" } },
      );
    }
    return Response.json({ error: "sync_failed" }, { status: 500 });
  }
}
