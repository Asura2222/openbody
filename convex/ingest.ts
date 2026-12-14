import { mutation } from "./_generated/server";
import { v } from "convex/values";

type Row = Record<string, unknown>;

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function level(value: unknown): "low" | "moderate" | "high" | null {
  return value === "low" || value === "moderate" || value === "high"
    ? value
    : null;
}

export const upsert = mutation({
  args: {
    token: v.string(),
    userId: v.string(),
    payload: v.any(),
  },
  handler: async (ctx, args) => {
    const expected = process.env.OPENBODY_READ_TOKEN;
    if (!expected || args.token !== expected) {
      throw new Error("unauthorized");
    }
    const userId = args.userId;
    if (!userId || userId.length > 120) throw new Error("invalid_user");

    const payload = (args.payload ?? {}) as {
      daily?: Row[];
      sleep?: Row[];
      workouts?: Row[];
      timezone?: string;
    };
    if (
      (payload.daily?.length ?? 0) > 400 ||
      (payload.sleep?.length ?? 0) > 400 ||
      (payload.workouts?.length ?? 0) > 400
    ) {
      throw new Error("payload_too_large");
    }
    if (payload.timezone && payload.timezone.length > 80) {
      throw new Error("invalid_payload");
    }
    const now = Date.now();
    const counts = { daily: 0, sleep: 0, workouts: 0 };

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    if (profile?.lastIngestAt && now - profile.lastIngestAt < 30_000) {
      throw new Error("rate_limited");
    }
    if (profile) {
      await ctx.db.patch(profile._id, {
        timezone: payload.timezone ?? profile.timezone,
        lastIngestAt: now,
      });
    } else {
      await ctx.db.insert("profiles", {
        userId: userId,
        timezone: payload.timezone ?? "UTC",
        units: "metric",
        createdAt: now,
        lastIngestAt: now,
      });
    }

    for (const row of payload.daily ?? []) {
      const day = str(row.day);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
      const doc = {
        userId: userId,
        day,
        source: "openbody",
        recovery: num(row.recovery),
        sleepTotalMin: num(row.sleepTotalMin),
        sleepNeedMin: num(row.sleepNeedMin),
        sleepEfficiency: num(row.sleepEfficiency),
        hrv: num(row.hrv),
        rhr: num(row.rhr),
        respRate: num(row.respRate),
        spo2: num(row.spo2),
        skinTemp: num(row.skinTemp),
        strain: num(row.strain),
        stress: level(row.stress),
        resilience: level(row.resilience),
        steps: num(row.steps),
        activeKcal: num(row.activeKcal),
        updatedAt: now,
      };
      const existing = await ctx.db
        .query("dailyMetrics")
        .withIndex("by_user_day", (q) =>
          q.eq("userId", userId).eq("day", day),
        )
        .unique();
      if (existing) await ctx.db.patch(existing._id, doc);
      else await ctx.db.insert("dailyMetrics", doc);
      counts.daily += 1;
    }

    for (const row of payload.sleep ?? []) {
      const externalId = str(row.id);
      const night = str(row.night);
      if (!externalId || externalId.length > 120 || !night) continue;
      const doc = {
        userId: userId,
        externalId,
        night,
        start: str(row.start),
        end: str(row.end),
        totalMin: num(row.totalMin) ?? 0,
        efficiency: num(row.efficiency) ?? 0,
        deepMin: num(row.deepMin) ?? 0,
        remMin: num(row.remMin) ?? 0,
        lightMin: num(row.lightMin) ?? 0,
        awakeMin: num(row.awakeMin) ?? 0,
        rhr: num(row.rhr),
        hrv: num(row.hrv),
        updatedAt: now,
      };
      const existing = await ctx.db
        .query("sleepSessions")
        .withIndex("by_user_night", (q) =>
          q.eq("userId", userId).eq("night", night),
        )
        .unique();
      if (existing) await ctx.db.patch(existing._id, doc);
      else await ctx.db.insert("sleepSessions", doc);
      counts.sleep += 1;
    }

    for (const row of payload.workouts ?? []) {
      const externalId = str(row.id);
      const start = str(row.start);
      if (!externalId || externalId.length > 120 || !start) continue;
      const doc = {
        userId: userId,
        externalId,
        sport: str(row.sport).slice(0, 80),
        start,
        end: str(row.end),
        strain: num(row.strain) ?? 0,
        avgHr: num(row.avgHr) ?? 0,
        maxHr: num(row.maxHr) ?? 0,
        kcal: num(row.kcal) ?? 0,
        distanceM: num(row.distanceM),
        updatedAt: now,
      };
      const existing = await ctx.db
        .query("workouts")
        .withIndex("by_user_start", (q) =>
          q.eq("userId", userId).eq("start", start),
        )
        .first();
      if (existing) await ctx.db.patch(existing._id, doc);
      else await ctx.db.insert("workouts", doc);
      counts.workouts += 1;
    }

    return { inserted: counts };
  },
});
