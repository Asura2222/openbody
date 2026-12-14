/**
 * One-off simulation: copy the last two weeks of the user's local Noop
 * history into OpenBody so the charts can be checked against real data.
 *
 * This is NOT the OpenBody collector. The shipping Helper reads the strap through
 * its own collector; this script only exists to validate the UI against the
 * user's existing history.
 *
 * Dry run:
 *   set -a; source .env.local; set +a
 *   pnpm tsx scripts/import-noop-history.ts
 *
 * Write (clears synced summaries first, then upserts):
 *   pnpm tsx scripts/import-noop-history.ts --write
 */
import { execFileSync } from "node:child_process";

import { ConvexHttpClient } from "convex/browser";

import { api } from "../convex/_generated/api";
import type { DailyMetric, SleepSession, Workout } from "../lib/types";

const DB =
  process.env.NOOP_DB_PATH ??
  `${process.env.HOME}/Library/Containers/com.noopapp.noop/Data/Library/Application Support/OpenWhoop/whoop.sqlite`;

const WRITE = process.argv.includes("--write");
const DAYS = 14;
const TIMEZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

type SeriesRow = { day: string; key: string; value: number };
type SleepRow = {
  startTs: number;
  endTs: number;
  efficiency: number | null;
  restingHr: number | null;
  avgHrv: number | null;
  stagesJSON: string | null;
};
type WorkoutRow = {
  startTs: number;
  endTs: number;
  sport: string;
  durationS: number | null;
  energyKcal: number | null;
  avgHr: number | null;
  maxHr: number | null;
  strain: number | null;
  distanceM: number | null;
};

function sql<T>(query: string): T[] {
  const output = execFileSync("sqlite3", ["-json", DB, query], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  }).trim();
  return output ? (JSON.parse(output) as T[]) : [];
}

function dayKey(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value ?? "01";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function shiftDay(day: string, delta: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}

function round(value: number | null | undefined, digits = 0): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function loadSeries(): SeriesRow[] {
  return sql<SeriesRow>(
    `SELECT day, key, value FROM metricSeries
     WHERE key IN (
       'recovery','sleep_total_min','sleep_need_min','sleep_efficiency',
       'sleep_deep_min','sleep_rem_min','sleep_light_min','awake_min',
       'hrv','rhr','resp_rate','spo2','skin_temp','strain','stress','energy_kcal'
     )
     ORDER BY day, key;`,
  );
}

function loadSkinHistory(): Array<{ day: string; value: number }> {
  return sql<{ day: string; value: number }>(
    "SELECT day, value FROM metricSeries WHERE key = 'skin_temp' ORDER BY day;",
  );
}

const series = loadSeries();
const skinHistory = loadSkinHistory();

const latest = sql<{ day: string }>(
  "SELECT MAX(day) AS day FROM metricSeries WHERE key = 'recovery';",
)[0]?.day;

if (!latest) {
  throw new Error("No Noop recovery history found.");
}

const first = shiftDay(latest, -(DAYS - 1));
const seriesDays = new Set(series.map((row) => row.day));

const byDay = new Map<string, Map<string, number>>();
for (const row of series) {
  if (!byDay.has(row.day)) byDay.set(row.day, new Map());
  byDay.get(row.day)!.set(row.key, row.value);
}

const days: DailyMetric[] = [];
for (let offset = 0; offset < DAYS; offset += 1) {
  const day = shiftDay(first, offset);
  if (!seriesDays.has(day)) continue;
  const values = byDay.get(day) ?? new Map<string, number>();
  const skin = values.get("skin_temp");
  const priorSkin = skinHistory
    .filter((row) => row.day < day)
    .slice(-30)
    .map((row) => row.value);
  const baseline = mean(priorSkin);
  const skinDeviation =
    typeof skin === "number" && baseline !== null ? skin - baseline : null;

  const stress = values.get("stress");

  days.push({
    day,
    recovery: round(values.get("recovery"), 0),
    sleepTotalMin: round(values.get("sleep_total_min"), 0),
    sleepNeedMin: round(values.get("sleep_need_min"), 0),
    sleepEfficiency: round(values.get("sleep_efficiency"), 0),
    hrv: round(values.get("hrv"), 0),
    rhr: round(values.get("rhr"), 0),
    respRate: round(values.get("resp_rate"), 1),
    spo2: round(values.get("spo2"), 1),
    skinTemp: round(skinDeviation, 2),
    // Noop's Effort metric is 0–100; OpenBody's strain surface is 0–21.
    strain:
      typeof values.get("strain") === "number"
        ? round(values.get("strain")! * 0.21, 2)
        : null,
    stress:
      typeof stress === "number"
        ? stress < 1
          ? "low"
          : stress < 2
            ? "moderate"
            : "high"
        : null,
    resilience: null,
    steps: null,
    activeKcal: round(values.get("energy_kcal"), 0),
  });
}

const startEpoch = Math.floor(
  new Date(`${first}T00:00:00Z`).getTime() / 1000,
);
const endEpoch = Math.floor(
  new Date(`${latest}T23:59:59Z`).getTime() / 1000,
);

const sleepRows = sql<SleepRow>(
  `SELECT startTs, endTs, efficiency, restingHr, avgHrv, stagesJSON
   FROM sleepSession
   WHERE startTs >= ${startEpoch} AND startTs <= ${endEpoch}
   ORDER BY startTs;`,
);

const sleepByNight = new Map<string, SleepSession>();
for (const row of sleepRows) {
  if (!row.stagesJSON) continue;
  let stages: { deep?: number; light?: number; rem?: number; awake?: number };
  try {
    stages = JSON.parse(row.stagesJSON) as typeof stages;
  } catch {
    continue;
  }
  const deep = Math.round(stages.deep ?? 0);
  const light = Math.round(stages.light ?? 0);
  const rem = Math.round(stages.rem ?? 0);
  const awake = Math.round(stages.awake ?? 0);
  const asleep = deep + light + rem;
  if (asleep <= 0) continue;

  const night = dayKey(new Date(row.startTs * 1000));
  const existing = sleepByNight.get(night);
  if (existing && existing.totalMin >= asleep) continue;

  sleepByNight.set(night, {
    id: `noop_sleep_${row.startTs}`,
    night,
    start: new Date(row.startTs * 1000).toISOString(),
    end: new Date(row.endTs * 1000).toISOString(),
    totalMin: asleep,
    efficiency: row.efficiency ?? 0,
    deepMin: deep,
    remMin: rem,
    lightMin: light,
    awakeMin: awake,
    rhr: row.restingHr,
    hrv: row.avgHrv,
  });
}

const sleep = [...sleepByNight.values()].sort((a, b) =>
  a.night.localeCompare(b.night),
);

const workoutRows = sql<WorkoutRow>(
  `SELECT startTs, endTs, sport, durationS, energyKcal, avgHr, maxHr, strain, distanceM
   FROM workout
   WHERE startTs >= ${startEpoch} AND startTs <= ${endEpoch}
   ORDER BY startTs;`,
);

const workouts: Workout[] = [];
for (const row of workoutRows) {
  if (
    row.energyKcal === null ||
    row.avgHr === null ||
    row.maxHr === null ||
    row.strain === null
  ) {
    console.warn(
      `Skipping workout ${new Date(row.startTs * 1000).toISOString()}: incomplete HR or energy fields.`,
    );
    continue;
  }
  workouts.push({
    id: `noop_workout_${row.startTs}`,
    sport: row.sport || "Activity",
    start: new Date(row.startTs * 1000).toISOString(),
    end: new Date(row.endTs * 1000).toISOString(),
    strain: round(Math.min(21, Math.max(0, row.strain * 0.21)), 2) ?? 0,
    avgHr: Math.round(row.avgHr),
    maxHr: Math.round(row.maxHr),
    kcal: Math.round(row.energyKcal),
    distanceM: round(row.distanceM, 0),
  });
}

const payload = {
  daily: days,
  sleep,
  workouts,
  timezone: TIMEZONE,
};

console.log(
  `Noop history: ${first} → ${latest} · ${days.length} daily · ${sleep.length} sleep · ${workouts.length} workouts · ${TIMEZONE}`,
);
console.log(
  `Latest daily: ${days.at(-1)?.day} · readiness ${days.at(-1)?.recovery} · sleep ${days.at(-1)?.sleepTotalMin} min · RHR ${days.at(-1)?.rhr} bpm`,
);

if (!WRITE) {
  console.log("Dry run. Add --write to clear OpenBody summaries and upsert this window.");
  process.exit(0);
}

const url = process.env.NEXT_PUBLIC_CONVEX_URL;
const readToken = process.env.OPENBODY_READ_TOKEN;
const syncToken = process.env.OPENBODY_SYNC_TOKEN;
if (!url || !readToken || !syncToken) {
  throw new Error("NEXT_PUBLIC_CONVEX_URL, OPENBODY_READ_TOKEN and OPENBODY_SYNC_TOKEN are required.");
}

const client = new ConvexHttpClient(url);
await client.mutation(api.metrics.clear, { token: readToken });
const result = await client.mutation(api.ingest.upsert, {
  token: syncToken,
  payload,
});

console.log("Wrote to Convex:", result.inserted);
