import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";

import type { DailyMetric, SleepSession, Workout } from "../lib/types.ts";
import type { Collector, CollectorSnapshot } from "./collector.ts";

const DAYS = 14;

const DEFAULT_DB = path.join(
  os.homedir(),
  "Library/Containers/com.noopapp.noop/Data/Library/Application Support/OpenWhoop/whoop.sqlite",
);

const TIMEZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

type DailyRow = {
  deviceId: string;
  day: string;
  totalSleepMin: number | null;
  efficiency: number | null;
  deepMin: number | null;
  remMin: number | null;
  lightMin: number | null;
  restingHr: number | null;
  avgHrv: number | null;
  recovery: number | null;
  strain: number | null;
  spo2Pct: number | null;
  skinTempDevC: number | null;
  respRateBpm: number | null;
  steps: number | null;
  activeKcalEst: number | null;
};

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
  energyKcal: number | null;
  avgHr: number | null;
  maxHr: number | null;
  strain: number | null;
  distanceM: number | null;
};

function dbPath(): string {
  return process.env.OPENBODY_LOCAL_DB_PATH ?? DEFAULT_DB;
}

function sql<T>(query: string): T[] {
  const file = dbPath();
  if (!existsSync(file)) {
    throw new Error(
      `No local health database found at ${file}. Set OPENBODY_LOCAL_DB_PATH to a readable SQLite health store.`,
    );
  }
  let output: string;
  try {
    output = execFileSync("sqlite3", ["-json", file, query], {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    }).trim();
  } catch (error) {
    throw new Error(
      `Could not read the local health database at ${file}: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }
  return output ? (JSON.parse(output) as T[]) : [];
}

function round(value: number | null | undefined, digits = 0): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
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

function localMidnight(offsetDays: number): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - offsetDays);
  return date;
}

/**
 * Reads the Mac's local OpenWhoop-compatible SQLite health store. The raw stream
 * stays on disk; this collector only reads the last 14 days and returns daily
 * summaries (plus recent sleep/workouts) for the Helper to sync.
 *
 * If the store is absent, sync fails with a clear message instead of inventing
 * demo rows. A direct BLE collector can implement the same Collector interface.
 */
export class LocalDbCollector implements Collector {
  async pair(): Promise<string> {
    try {
      const rows = sql<{ brand: string; model: string; nickname: string | null }>(
        "SELECT brand, model, nickname FROM pairedDevice ORDER BY lastSeenAt DESC LIMIT 1;",
      );
      const row = rows[0];
      if (row) {
        if (row.nickname?.trim()) return row.nickname.trim();
        if (row.brand) return `${row.brand} Strap`;
        return `${row.brand} ${row.model}`.trim();
      }
    } catch {
      // Pairing should still succeed if the optional device table is empty.
    }
    return "OpenBody Strap";
  }

  async snapshot(): Promise<CollectorSnapshot> {
    const days = Array.from({ length: DAYS }, (_, index) => {
      const date = localMidnight(DAYS - 1 - index);
      const next = new Date(date);
      next.setDate(next.getDate() + 1);
      return {
        day: dayKey(date),
        start: Math.floor(date.getTime() / 1000),
        end: Math.floor(next.getTime() / 1000),
      };
    });
    const firstDay = days[0].day;
    const lastDay = days[days.length - 1].day;
    const firstEpoch = days[0].start;

    const dailyByDay = new Map<string, DailyRow>();
    const dailyRows = sql<DailyRow>(
      `SELECT deviceId, day, totalSleepMin, efficiency, deepMin, remMin, lightMin,
              restingHr, avgHrv, recovery, strain, spo2Pct, skinTempDevC,
              respRateBpm, steps, activeKcalEst
       FROM dailyMetric
       WHERE day >= '${firstDay}' AND day <= '${lastDay}'
       ORDER BY day ASC;`,
    );
    // Prefer imported rows, then computed rows, but keep fields that only the
    // other row has.
    const rank = (id: string) => (id === "my-whoop" ? 0 : id === "my-whoop-noop" ? 1 : 2);
    for (const row of dailyRows.sort((a, b) => rank(a.deviceId) - rank(b.deviceId))) {
      const existing = dailyByDay.get(row.day);
      if (!existing) {
        dailyByDay.set(row.day, { ...row });
      } else {
        for (const key of Object.keys(row) as Array<keyof DailyRow>) {
          if (existing[key] === null && row[key] !== null) {
            (existing as unknown as Record<string, unknown>)[key] = row[key];
          }
        }
      }
    }

    const seriesRows = sql<SeriesRow>(
      `SELECT day, key, value FROM metricSeries
       WHERE day >= '${firstDay}' AND day <= '${lastDay}'
         AND key IN ('recovery','sleep_total_min','sleep_need_min','sleep_efficiency',
                     'hrv','rhr','resp_rate','spo2','skin_temp','strain','stress','energy_kcal');`,
    );
    const series = new Map<string, Map<string, number>>();
    for (const row of seriesRows) {
      if (!series.has(row.day)) series.set(row.day, new Map());
      series.get(row.day)!.set(row.key, row.value);
    }

    const daily: DailyMetric[] = [];
    for (const { day, start, end } of days) {
      const row = dailyByDay.get(day);
      const values = series.get(day);
      const hr = sql<{ bpm: number }>(
        `SELECT bpm FROM hrSample WHERE ts >= ${start} AND ts < ${end} ORDER BY bpm ASC;`,
      );
      const rr = sql<{ ts: number; rrMs: number }>(
        `SELECT ts, rrMs FROM rrInterval WHERE ts >= ${start} AND ts < ${end} ORDER BY ts ASC;`,
      );

      const restingHr =
        row?.restingHr ??
        values?.get("rhr") ??
        (hr.length >= 60
          ? Math.round(hr[Math.floor(hr.length * 0.05)]?.bpm ?? hr[0].bpm)
          : null);

      let hrv = row?.avgHrv ?? values?.get("hrv") ?? null;
      if (hrv === null) {
        const diffs: number[] = [];
        let previous: { ts: number; rrMs: number } | null = null;
        for (const sample of rr) {
          if (sample.rrMs < 300 || sample.rrMs > 2000) {
            previous = null;
            continue;
          }
          if (previous && sample.ts - previous.ts <= 3) {
            diffs.push((sample.rrMs - previous.rrMs) ** 2);
          }
          previous = sample;
        }
        if (diffs.length >= 50) {
          hrv = Math.sqrt(diffs.reduce((sum, value) => sum + value, 0) / diffs.length);
        }
      }

      const strainRaw = row?.strain ?? values?.get("strain") ?? null;
      // The local store uses a 0–100 effort scale; OpenBody surfaces 0–21.
      const strain =
        strainRaw !== null && strainRaw > 0 ? strainRaw * 0.21 : null;
      const recovery = row?.recovery ?? values?.get("recovery") ?? null;
      const sleepTotal = row?.totalSleepMin ?? values?.get("sleep_total_min") ?? null;
      const efficiency = row?.efficiency ?? values?.get("sleep_efficiency") ?? null;
      const activeKcal =
        row?.activeKcalEst ?? values?.get("energy_kcal") ?? null;

      const hasAny =
        recovery !== null ||
        sleepTotal !== null ||
        restingHr !== null ||
        hrv !== null ||
        strain !== null ||
        activeKcal !== null ||
        row?.spo2Pct != null ||
        row?.respRateBpm != null;
      if (!hasAny) continue;

      daily.push({
        day,
        recovery: recovery !== null && recovery > 0 ? round(recovery, 0) : null,
        sleepTotalMin: sleepTotal !== null && sleepTotal > 0 ? round(sleepTotal, 0) : null,
        sleepNeedMin: round(values?.get("sleep_need_min") ?? null, 0),
        sleepEfficiency:
          efficiency !== null && efficiency > 0 ? round(efficiency, 0) : null,
        hrv: hrv !== null && hrv > 0 ? round(hrv, 0) : null,
        rhr: restingHr !== null && restingHr > 0 ? round(restingHr, 0) : null,
        respRate: row?.respRateBpm ?? values?.get("resp_rate") ?? null,
        spo2: row?.spo2Pct ?? values?.get("spo2") ?? null,
        skinTemp:
          row?.skinTempDevC !== null &&
          row?.skinTempDevC !== undefined &&
          Math.abs(row.skinTempDevC) <= 10
            ? round(row.skinTempDevC, 2)
            : null,
        strain: strain !== null ? round(strain, 2) : null,
        stress: null,
        resilience: null,
        steps: row?.steps ?? null,
        activeKcal: activeKcal !== null ? round(activeKcal, 0) : null,
      });
    }

    const sleepRows = sql<SleepRow>(
      `SELECT startTs, endTs, efficiency, restingHr, avgHrv, stagesJSON
       FROM sleepSession
       WHERE startTs >= ${firstEpoch}
       ORDER BY startTs ASC;`,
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
        id: `local_sleep_${row.startTs}`,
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
      `SELECT startTs, endTs, sport, energyKcal, avgHr, maxHr, strain, distanceM
       FROM workout WHERE startTs >= ${firstEpoch} ORDER BY startTs ASC;`,
    );
    const workouts: Workout[] = [];
    for (const row of workoutRows) {
      if (
        row.energyKcal === null ||
        row.avgHr === null ||
        row.maxHr === null ||
        row.strain === null
      ) {
        continue;
      }
      workouts.push({
        id: `local_workout_${row.startTs}`,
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

    return { daily, sleep, workouts };
  }
}
