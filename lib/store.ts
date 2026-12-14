import { ConvexHttpClient } from "convex/browser";

import { api } from "@/convex/_generated/api";
import type { DailyMetric, SleepSession, Snapshot, Workout } from "./types";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const client = convexUrl ? new ConvexHttpClient(convexUrl) : null;
const adminToken = process.env.OPENBODY_READ_TOKEN ?? "";

export interface SnapshotInput {
  daily?: DailyMetric[];
  sleep?: SleepSession[];
  workouts?: Workout[];
  timezone?: string;
}

export function emptySnapshot(): Snapshot {
  return {
    generatedAt: new Date().toISOString(),
    timezone: "UTC",
    source: "openbody",
    daily: [],
    sleep: [],
    workouts: [],
    freshness: {
      lastSyncAt: null,
      lastSampleAt: null,
      days: 0,
      stale: true,
    },
  };
}

export async function readSnapshotForUser(
  userId: string,
): Promise<Snapshot> {
  if (!client || !userId || !adminToken) return emptySnapshot();
  try {
    const snapshot = await client.query(api.metrics.snapshot, {
      token: adminToken,
      userId,
      days: 400,
    });
    return snapshot as Snapshot;
  } catch {
    return emptySnapshot();
  }
}

export async function mergeSnapshot(
  input: SnapshotInput,
  userId: string,
): Promise<{
  snapshot: Snapshot;
  inserted: { daily: number; sleep: number; workouts: number };
}> {
  if (!client) {
    throw new Error("Convex is not configured.");
  }

  const result = await client.mutation(api.ingest.upsert, {
    token: adminToken,
    userId,
    payload: input,
  });

  return {
    snapshot: await readSnapshotForUser(userId),
    inserted: result.inserted,
  };
}

export async function clearSnapshot(userId: string): Promise<void> {
  if (!client || !userId) return;
  await client.mutation(api.metrics.clear, {
    token: adminToken,
    userId,
  });
}
