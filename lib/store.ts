import { promises as fs } from "node:fs";
import path from "node:path";

import type { DailyMetric, SleepSession, Snapshot, Workout } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "boop.json");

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
    source: "boop",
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
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Snapshot;
    if (!parsed || !Array.isArray(parsed.daily)) return emptySnapshot();
    return parsed;
  } catch {
    return emptySnapshot();
  }
}

export async function writeSnapshot(snapshot: Snapshot): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(snapshot, null, 2), "utf8");
}

export async function mergeSnapshot(input: SnapshotInput): Promise<{
  snapshot: Snapshot;
  inserted: { daily: number; sleep: number; workouts: number };
}> {
  const current = await readSnapshot();

  const dailyMap = new Map(current.daily.map((row) => [row.day, row]));
  for (const row of input.daily ?? []) dailyMap.set(row.day, row);

  const sleepMap = new Map(current.sleep.map((row) => [row.id, row]));
  for (const row of input.sleep ?? []) sleepMap.set(row.id, row);

  const workoutMap = new Map(current.workouts.map((row) => [row.id, row]));
  for (const row of input.workouts ?? []) workoutMap.set(row.id, row);

  const daily = [...dailyMap.values()]
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(-400);
  const sleep = [...sleepMap.values()]
    .sort((a, b) => a.night.localeCompare(b.night))
    .slice(-400);
  const workouts = [...workoutMap.values()]
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(-400);

  const snapshot: Snapshot = {
    ...current,
    generatedAt: new Date().toISOString(),
    timezone: input.timezone ?? current.timezone,
    daily,
    sleep,
    workouts,
    freshness: {
      ...current.freshness,
      lastSyncAt: new Date().toISOString(),
      days: daily.length,
      stale: false,
    },
  };

  await writeSnapshot(snapshot);

  return {
    snapshot,
    inserted: {
      daily: input.daily?.length ?? 0,
      sleep: input.sleep?.length ?? 0,
      workouts: input.workouts?.length ?? 0,
    },
  };
}

export async function getFreshness(): Promise<Snapshot["freshness"]> {
  const snapshot = await readSnapshot();
  return snapshot.freshness;
}

export async function clearSnapshot(): Promise<void> {
  await writeSnapshot(emptySnapshot());
}

