import { ConvexHttpClient } from "convex/browser";

import { api } from "@/convex/_generated/api";
import type { DailyMetric, SleepSession, Snapshot, Workout } from "./types";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const client = convexUrl ? new ConvexHttpClient(convexUrl) : null;
const readToken = process.env.OPENBODY_READ_TOKEN ?? "";
const syncToken = process.env.OPENBODY_SYNC_TOKEN ?? "";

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

export async function readSnapshot(): Promise<Snapshot> {
  if (!client) return emptySnapshot();
  try {
    const snapshot = await client.query(api.metrics.snapshot, {
      token: readToken,
      days: 400,
    });
    return snapshot as Snapshot;
  } catch {
    return emptySnapshot();
  }
}

export async function mergeSnapshot(input: SnapshotInput): Promise<{
  snapshot: Snapshot;
  inserted: { daily: number; sleep: number; workouts: number };
}> {
  if (!client) {
    throw new Error("Convex is not configured.");
  }

  const result = await client.mutation(api.ingest.upsert, {
    token: syncToken,
    payload: input,
  });

  return {
    snapshot: await readSnapshot(),
    inserted: result.inserted,
  };
}

export async function clearSnapshot(): Promise<void> {
  if (!client) return;
  await client.mutation(api.metrics.clear, { token: readToken });
}

export async function getFreshness(): Promise<Snapshot["freshness"]> {
  const snapshot = await readSnapshot();
  return snapshot.freshness;
}
