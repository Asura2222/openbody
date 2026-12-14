export type StressLevel = "low" | "moderate" | "high";
export type ResilienceLevel = "low" | "moderate" | "high";

export interface DailyMetric {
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
  stress: StressLevel | null;
  resilience: ResilienceLevel | null;
  steps: number | null;
  activeKcal: number | null;
}

export interface SleepSession {
  id: string;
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
}

export interface Workout {
  id: string;
  sport: string;
  start: string;
  end: string;
  strain: number;
  avgHr: number;
  maxHr: number;
  kcal: number;
  distanceM: number | null;
}

export interface Freshness {
  lastSyncAt: string | null;
  lastSampleAt: string | null;
  days: number;
  stale: boolean;
}

export interface Snapshot {
  generatedAt: string;
  timezone: string;
  source: "openbody";
  daily: DailyMetric[];
  sleep: SleepSession[];
  workouts: Workout[];
  freshness: Freshness;
}

export type MetricKey =
  | "recovery"
  | "sleep_total_min"
  | "hrv"
  | "rhr"
  | "resp_rate"
  | "spo2"
  | "strain"
  | "steps"
  | "active_kcal";
