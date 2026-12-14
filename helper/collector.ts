import type {
  DailyMetric,
  ResilienceLevel,
  SleepSession,
  StressLevel,
  Workout,
} from "../lib/types.ts";

export interface Collector {
  pair(): Promise<string>;
  snapshot(): Promise<{
    daily: DailyMetric[];
    sleep: SleepSession[];
    workouts: Workout[];
  }>;
}

export type CollectorSnapshot = Awaited<ReturnType<Collector["snapshot"]>>;

const DAYS = 14;

// Fixed two-week patterns ending today. No randomness: running sync twice in
// the same day produces the same payload, so the server upserts instead of
// duplicating rows.
const SLEEP_MIN = [430, 455, 402, 468, 440, 475, 462, 448, 470, 436, 482, 454, 468, 462];
const RECOVERY = [71, 76, 68, 82, 74, 80, 78, 72, 79, 70, 84, 76, 81, 78];
const HRV = [58, 61, 55, 66, 60, 64, 62, 57, 63, 56, 68, 60, 65, 64];
const RHR = [55, 54, 56, 52, 54, 51, 53, 55, 52, 56, 50, 54, 51, 52];
const RESP_RATE = [
  14.6, 14.4, 14.8, 14.1, 14.3, 14.0, 14.2, 14.5, 14.1, 14.6, 13.9, 14.3, 14.0, 14.2,
];
const SPO2 = [96, 97, 96, 97, 97, 98, 97, 96, 97, 96, 98, 97, 97, 97];
const SKIN_TEMP = [0.1, 0.2, 0.3, 0.1, 0.2, 0.1, 0.2, 0.3, 0.1, 0.2, 0.0, 0.1, 0.2, 0.2];
const STRAIN = [9.4, 12.1, 8.2, 14.6, 10.3, 13.2, 11.4, 9.8, 12.7, 8.9, 15.1, 10.6, 12.9, 12.4];
const STEPS = [
  6120, 8340, 5480, 10120, 7280, 9120, 7860, 6540, 8420, 5980, 11240, 7010, 8920, 7640,
];
const ACTIVE_KCAL = [420, 610, 380, 740, 510, 680, 560, 430, 640, 400, 790, 470, 660, 540];

const STRESS: StressLevel[] = [
  "low",
  "low",
  "moderate",
  "low",
  "moderate",
  "low",
  "moderate",
  "moderate",
  "low",
  "moderate",
  "low",
  "low",
  "moderate",
  "moderate",
];

const RESILIENCE: ResilienceLevel[] = [
  "high",
  "high",
  "moderate",
  "high",
  "high",
  "high",
  "high",
  "moderate",
  "high",
  "moderate",
  "high",
  "high",
  "high",
  "high",
];

const WORKOUTS = [
  {
    key: "run",
    sport: "Run",
    dayOffset: -1,
    startMinute: 7 * 60 + 40,
    durationMin: 48,
    strain: 9.8,
    avgHr: 148,
    maxHr: 171,
    kcal: 412,
    distanceM: 7200,
  },
  {
    key: "strength",
    sport: "Strength",
    dayOffset: -3,
    startMinute: 18 * 60 + 10,
    durationMin: 52,
    strain: 7.4,
    avgHr: 121,
    maxHr: 152,
    kcal: 286,
    distanceM: null,
  },
  {
    key: "walk",
    sport: "Walk",
    dayOffset: -5,
    startMinute: 12 * 60 + 30,
    durationMin: 48,
    strain: 3.1,
    avgHr: 96,
    maxHr: 112,
    kcal: 148,
    distanceM: 4100,
  },
] as const;

/**
 * The first-slice collector. A real BLE collector implements the same
 * `Collector` interface, so the CLI and ingest payload stay unchanged.
 */
export class MockCollector implements Collector {
  async pair(): Promise<string> {
    return "OpenBody Strap";
  }

  async snapshot(): Promise<CollectorSnapshot> {
    return {
      daily: buildDaily(),
      sleep: buildSleep(),
      workouts: buildWorkouts(),
    };
  }
}

function buildDaily(): DailyMetric[] {
  return Array.from({ length: DAYS }, (_, index) => ({
    day: dayKey(index - (DAYS - 1)),
    recovery: RECOVERY[index],
    sleepTotalMin: SLEEP_MIN[index],
    sleepNeedMin: 480,
    sleepEfficiency: 88 + (index % 5),
    hrv: HRV[index],
    rhr: RHR[index],
    respRate: RESP_RATE[index],
    spo2: SPO2[index],
    skinTemp: SKIN_TEMP[index],
    strain: STRAIN[index],
    stress: STRESS[index],
    resilience: RESILIENCE[index],
    steps: STEPS[index],
    activeKcal: ACTIVE_KCAL[index],
  }));
}

function buildSleep(): SleepSession[] {
  return Array.from({ length: DAYS }, (_, index) => {
    const night = dayKey(index - DAYS);
    const total = SLEEP_MIN[index];
    const efficiency = 88 + (index % 5);
    const deep = Math.round(total * 0.18);
    const rem = Math.round(total * 0.22);
    const light = total - deep - rem;
    const awake = Math.max(8, Math.round((total * (100 - efficiency)) / efficiency));
    const startMinute = 23 * 60 + 8 + (index % 4) * 5;

    return {
      id: `sleep_${night}`,
      night,
      start: localDateTime(night, startMinute),
      end: localDateTime(night, startMinute + total + awake),
      totalMin: total,
      efficiency,
      deepMin: deep,
      remMin: rem,
      lightMin: light,
      awakeMin: awake,
      rhr: RHR[index],
      hrv: HRV[index],
    };
  });
}

function buildWorkouts(): Workout[] {
  return WORKOUTS.map((workout) => {
    const day = dayKey(workout.dayOffset);
    return {
      id: `wo_${workout.key}_${day}`,
      sport: workout.sport,
      start: localDateTime(day, workout.startMinute),
      end: localDateTime(day, workout.startMinute + workout.durationMin),
      strain: workout.strain,
      avgHr: workout.avgHr,
      maxHr: workout.maxHr,
      kcal: workout.kcal,
      distanceM: workout.distanceM,
    };
  });
}

/** Local calendar date, so day keys match the user's calendar rather than UTC. */
function dayKey(offsetFromToday: number): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offsetFromToday);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Local wall-clock time on `day`, serialized as ISO for the ingest schema. */
function localDateTime(day: string, minutesFromMidnight: number): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date, 0, minutesFromMidnight, 0, 0).toISOString();
}
