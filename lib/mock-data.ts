import type {
  DailyMetric,
  ResilienceLevel,
  SleepSession,
  Snapshot,
  StressLevel,
  Workout,
} from "./types";

const sleepMin = [430, 455, 402, 468, 440, 475, 462, 448, 470, 436, 482, 454, 468, 462];
const recovery = [71, 76, 68, 82, 74, 80, 78, 72, 79, 70, 84, 76, 81, 78];
const hrv = [58, 61, 55, 66, 60, 64, 62, 57, 63, 56, 68, 60, 65, 64];
const rhr = [55, 54, 56, 52, 54, 51, 53, 55, 52, 56, 50, 54, 51, 52];
const resp = [14.6, 14.4, 14.8, 14.1, 14.3, 14.0, 14.2, 14.5, 14.1, 14.6, 13.9, 14.3, 14.0, 14.2];
const spo2 = [96, 97, 96, 97, 97, 98, 97, 96, 97, 96, 98, 97, 97, 97];
const skin = [0.1, 0.2, 0.3, 0.1, 0.2, 0.1, 0.2, 0.3, 0.1, 0.2, 0.0, 0.1, 0.2, 0.2];
const strain = [9.4, 12.1, 8.2, 14.6, 10.3, 13.2, 11.4, 9.8, 12.7, 8.9, 15.1, 10.6, 12.9, 12.4];
const steps = [6120, 8340, 5480, 10120, 7280, 9120, 7860, 6540, 8420, 5980, 11240, 7010, 8920, 7640];
const kcal = [420, 610, 380, 740, 510, 680, 560, 430, 640, 400, 790, 470, 660, 540];
const stress: StressLevel[] = [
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
const resilience: ResilienceLevel[] = [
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

function dayKey(offsetFromToday: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetFromToday);
  return d.toISOString().slice(0, 10);
}

function at(day: string, hour: number, minute = 0): string {
  return new Date(`${day}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`).toISOString();
}

const daily: DailyMetric[] = Array.from({ length: 14 }, (_, i) => {
  const day = dayKey(i - 13);
  return {
    day,
    recovery: recovery[i],
    sleepTotalMin: sleepMin[i],
    sleepNeedMin: 480,
    sleepEfficiency: 88 + (i % 5),
    hrv: hrv[i],
    rhr: rhr[i],
    respRate: resp[i],
    spo2: spo2[i],
    skinTemp: skin[i],
    strain: strain[i],
    stress: stress[i],
    resilience: resilience[i],
    steps: steps[i],
    activeKcal: kcal[i],
  };
});

const sleep: SleepSession[] = Array.from({ length: 7 }, (_, i) => {
  const idx = 13 - (6 - i);
  const night = dayKey(idx - 1);
  const total = sleepMin[idx];
  const deep = Math.round(total * 0.18);
  const rem = Math.round(total * 0.22);
  const light = total - deep - rem;
  return {
    id: `sleep_${night}`,
    night,
    start: at(night, 23, 12),
    end: at(dayKey(idx), 7, 4),
    totalMin: total,
    efficiency: 88 + (idx % 5),
    deepMin: deep,
    remMin: rem,
    lightMin: light,
    awakeMin: 14 + (idx % 7),
    rhr: rhr[idx],
    hrv: hrv[idx],
  };
});

const workouts: Workout[] = [
  {
    id: "wo_1",
    sport: "Run",
    start: at(dayKey(-1), 7, 40),
    end: at(dayKey(-1), 8, 28),
    strain: 9.8,
    avgHr: 148,
    maxHr: 171,
    kcal: 412,
    distanceM: 7200,
  },
  {
    id: "wo_2",
    sport: "Strength",
    start: at(dayKey(-3), 18, 10),
    end: at(dayKey(-3), 19, 2),
    strain: 7.4,
    avgHr: 121,
    maxHr: 152,
    kcal: 286,
    distanceM: null,
  },
  {
    id: "wo_3",
    sport: "Walk",
    start: at(dayKey(-5), 12, 30),
    end: at(dayKey(-5), 13, 18),
    strain: 3.1,
    avgHr: 96,
    maxHr: 112,
    kcal: 148,
    distanceM: 4100,
  },
];

export function mockSnapshot(): Snapshot {
  return {
    generatedAt: new Date().toISOString(),
    timezone: "America/Los_Angeles",
    source: "boop",
    daily,
    sleep,
    workouts,
    freshness: {
      lastSyncAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
      lastSampleAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
      days: 14,
      stale: false,
    },
  };
}
