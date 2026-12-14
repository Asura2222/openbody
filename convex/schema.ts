import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const level = v.union(
  v.literal("low"),
  v.literal("moderate"),
  v.literal("high"),
);

export default defineSchema({
  profiles: defineTable({
    userId: v.string(),
    timezone: v.string(),
    units: v.string(),
    createdAt: v.number(),
    lastIngestAt: v.optional(v.number()),
  }).index("by_user", ["userId"]),

  waitlist: defineTable({
    email: v.string(),
    source: v.string(),
    createdAt: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_created", ["createdAt"]),

  connections: defineTable({
    userId: v.string(),
    provider: v.literal("openbody"),
    deviceName: v.string(),
    platform: v.string(),
    status: v.union(v.literal("active"), v.literal("paused"), v.literal("error")),
    lastSyncAt: v.union(v.number(), v.null()),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  syncTokens: defineTable({
    userId: v.string(),
    connectionId: v.id("connections"),
    tokenHash: v.string(),
    prefix: v.string(),
    lastUsedAt: v.union(v.number(), v.null()),
    revokedAt: v.union(v.number(), v.null()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_hash", ["tokenHash"]),

  dailyMetrics: defineTable({
    userId: v.string(),
    day: v.string(),
    source: v.string(),
    recovery: v.union(v.number(), v.null()),
    sleepTotalMin: v.union(v.number(), v.null()),
    sleepNeedMin: v.union(v.number(), v.null()),
    sleepEfficiency: v.union(v.number(), v.null()),
    hrv: v.union(v.number(), v.null()),
    rhr: v.union(v.number(), v.null()),
    respRate: v.union(v.number(), v.null()),
    spo2: v.union(v.number(), v.null()),
    skinTemp: v.union(v.number(), v.null()),
    strain: v.union(v.number(), v.null()),
    stress: v.union(level, v.null()),
    resilience: v.union(level, v.null()),
    steps: v.union(v.number(), v.null()),
    activeKcal: v.union(v.number(), v.null()),
    updatedAt: v.number(),
  }).index("by_user_day", ["userId", "day"]),

  sleepSessions: defineTable({
    userId: v.string(),
    externalId: v.string(),
    night: v.string(),
    start: v.string(),
    end: v.string(),
    totalMin: v.number(),
    efficiency: v.number(),
    deepMin: v.number(),
    remMin: v.number(),
    lightMin: v.number(),
    awakeMin: v.number(),
    rhr: v.union(v.number(), v.null()),
    hrv: v.union(v.number(), v.null()),
    updatedAt: v.number(),
  }).index("by_user_night", ["userId", "night"]),

  workouts: defineTable({
    userId: v.string(),
    externalId: v.string(),
    sport: v.string(),
    start: v.string(),
    end: v.string(),
    strain: v.number(),
    avgHr: v.number(),
    maxHr: v.number(),
    kcal: v.number(),
    distanceM: v.union(v.number(), v.null()),
    updatedAt: v.number(),
  }).index("by_user_start", ["userId", "start"]),

  syncRuns: defineTable({
    userId: v.string(),
    connectionId: v.id("connections"),
    startedAt: v.number(),
    finishedAt: v.union(v.number(), v.null()),
    status: v.union(v.literal("ok"), v.literal("error")),
    rows: v.object({
      daily: v.number(),
      sleep: v.number(),
      workouts: v.number(),
    }),
    errorCode: v.union(v.string(), v.null()),
  }).index("by_user_started", ["userId", "startedAt"]),

  mcpTokens: defineTable({
    userId: v.string(),
    name: v.string(),
    tokenHash: v.string(),
    prefix: v.string(),
    lastUsedAt: v.union(v.number(), v.null()),
    revokedAt: v.union(v.number(), v.null()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_hash", ["tokenHash"]),

  mcpCalls: defineTable({
    userId: v.string(),
    tokenId: v.id("mcpTokens"),
    tool: v.string(),
    argsDigest: v.string(),
    rows: v.number(),
    durationMs: v.number(),
    at: v.number(),
  }).index("by_user_at", ["userId", "at"]),

  auditEvents: defineTable({
    userId: v.string(),
    kind: v.string(),
    detail: v.string(),
    at: v.number(),
  }).index("by_user_at", ["userId", "at"]),
});
