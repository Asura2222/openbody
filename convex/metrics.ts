import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

function assertRead(token: string) {
  const expected = process.env.OPENBODY_READ_TOKEN;
  if (!expected || token !== expected) {
    throw new Error("unauthorized");
  }
}

function mapDaily(doc: {
  day: string;
  recovery: number | null;
  sleepTotalMin: number | null;
  sleepNeedMin: number | null;
  sleepEfficiency: number | null;
  hrv: number | null;
  rhr: number | null;
  respRate: number | null;
  spo2: number | null;
  skinTemp: number | null;
  strain: number | null;
  stress: "low" | "moderate" | "high" | null;
  resilience: "low" | "moderate" | "high" | null;
  steps: number | null;
  activeKcal: number | null;
}) {
  return {
    day: doc.day,
    recovery: doc.recovery,
    sleepTotalMin: doc.sleepTotalMin,
    sleepNeedMin: doc.sleepNeedMin,
    sleepEfficiency: doc.sleepEfficiency,
    hrv: doc.hrv,
    rhr: doc.rhr,
    respRate: doc.respRate,
    spo2: doc.spo2,
    skinTemp: doc.skinTemp,
    strain: doc.strain,
    stress: doc.stress,
    resilience: doc.resilience,
    steps: doc.steps,
    activeKcal: doc.activeKcal,
  };
}

function mapSleep(doc: {
  externalId: string;
  night: string;
  start: string;
  end: string;
  totalMin: number;
  efficiency: number;
  deepMin: number;
  remMin: number;
  lightMin: number;
  awakeMin: number;
  rhr: number | null;
  hrv: number | null;
}) {
  return {
    id: doc.externalId,
    night: doc.night,
    start: doc.start,
    end: doc.end,
    totalMin: doc.totalMin,
    efficiency: doc.efficiency,
    deepMin: doc.deepMin,
    remMin: doc.remMin,
    lightMin: doc.lightMin,
    awakeMin: doc.awakeMin,
    rhr: doc.rhr,
    hrv: doc.hrv,
  };
}

function mapWorkout(doc: {
  externalId: string;
  sport: string;
  start: string;
  end: string;
  strain: number;
  avgHr: number;
  maxHr: number;
  kcal: number;
  distanceM: number | null;
}) {
  return {
    id: doc.externalId,
    sport: doc.sport,
    start: doc.start,
    end: doc.end,
    strain: doc.strain,
    avgHr: doc.avgHr,
    maxHr: doc.maxHr,
    kcal: doc.kcal,
    distanceM: doc.distanceM,
  };
}

export const snapshot = query({
  args: {
    token: v.string(),
    userId: v.string(),
    days: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    assertRead(args.token);
    if (!args.userId || args.userId.length > 120) throw new Error("invalid_user");
    const userId = args.userId;
    const limit = Math.min(Math.max(Math.floor(args.days ?? 400), 1), 400);

    const dailyDocs = await ctx.db
      .query("dailyMetrics")
      .withIndex("by_user_day", (q) => q.eq("userId", userId))
      .order("desc")
      .take(limit);

    const sleepDocs = await ctx.db
      .query("sleepSessions")
      .withIndex("by_user_night", (q) => q.eq("userId", userId))
      .order("desc")
      .take(400);

    const workoutDocs = await ctx.db
      .query("workouts")
      .withIndex("by_user_start", (q) => q.eq("userId", userId))
      .order("desc")
      .take(400);

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    const daily = dailyDocs
      .slice()
      .sort((a, b) => a.day.localeCompare(b.day))
      .map(mapDaily);
    const lastSync = dailyDocs.reduce(
      (max, doc) => Math.max(max, doc.updatedAt),
      0,
    );
    const latestDay = daily.at(-1)?.day ?? null;
    const latestDayMs = latestDay
      ? new Date(`${latestDay}T12:00:00Z`).getTime()
      : null;
    const stale =
      latestDayMs === null || Date.now() - latestDayMs > 2 * 86_400_000;

    return {
      generatedAt: new Date().toISOString(),
      timezone: profile?.timezone ?? "UTC",
      source: "openbody" as const,
      daily,
      sleep: sleepDocs.map(mapSleep),
      workouts: workoutDocs.map(mapWorkout),
      freshness: {
        lastSyncAt: lastSync ? new Date(lastSync).toISOString() : null,
        lastSampleAt: latestDay ? `${latestDay}T12:00:00.000Z` : null,
        days: daily.length,
        stale,
      },
    };
  },
});

export const clear = mutation({
  args: { token: v.string(), userId: v.string() },
  handler: async (ctx, args) => {
    assertRead(args.token);
    if (!args.userId || args.userId.length > 120) throw new Error("invalid_user");
    const userId = args.userId;

    const daily = await ctx.db
      .query("dailyMetrics")
      .filter((q) => q.eq(q.field("userId"), userId))
      .collect();
    for (const doc of daily) await ctx.db.delete(doc._id);

    const sleep = await ctx.db
      .query("sleepSessions")
      .filter((q) => q.eq(q.field("userId"), userId))
      .collect();
    for (const doc of sleep) await ctx.db.delete(doc._id);

    const workouts = await ctx.db
      .query("workouts")
      .filter((q) => q.eq(q.field("userId"), userId))
      .collect();
    for (const doc of workouts) await ctx.db.delete(doc._id);

    return { ok: true };
  },
});
