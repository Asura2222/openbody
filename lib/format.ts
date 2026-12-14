import type { DailyMetric } from "./types";

export function formatMinutes(minutes: number | null): string {
  if (minutes === null || !Number.isFinite(minutes)) return "—";
  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  if (hours === 0) return `${mins}m`;
  return `${hours}h ${String(mins).padStart(2, "0")}m`;
}

export function formatDay(
  day: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    day: "numeric",
    month: "short",
  },
): string {
  const date = new Date(`${day}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return day;
  return new Intl.DateTimeFormat("en-GB", {
    ...options,
    timeZone: "UTC",
  }).format(date);
}

export function shiftDay(day: string, delta: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return day;
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}

/** A calendar-complete window ending on the latest stored day. */
export function recentDays(rows: DailyMetric[], count = 14): DailyMetric[] {
  const end = rows.at(-1)?.day;
  if (!end) return [];
  const byDay = new Map(rows.map((row) => [row.day, row]));
  return Array.from({ length: count }, (_, index) => {
    const day = shiftDay(end, index - (count - 1));
    return (
      byDay.get(day) ?? {
        day,
        recovery: null,
        sleepTotalMin: null,
        sleepNeedMin: null,
        sleepEfficiency: null,
        hrv: null,
        rhr: null,
        respRate: null,
        spo2: null,
        skinTemp: null,
        strain: null,
        stress: null,
        resilience: null,
        steps: null,
        activeKcal: null,
      }
    );
  });
}

export function todayInTimezone(timezone: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const part = (type: "year" | "month" | "day") =>
      parts.find((item) => item.type === type)?.value ?? "01";
    return `${part("year")}-${part("month")}-${part("day")}`;
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function daysSince(day: string): number {
  const then = new Date(`${day}T12:00:00Z`).getTime();
  if (Number.isNaN(then)) return 0;
  return Math.max(0, Math.floor((Date.now() - then) / 86_400_000));
}

export function mean(values: Array<number | null | undefined>): number | null {
  const clean = values.filter(
    (value): value is number => typeof value === "number" && Number.isFinite(value),
  );
  if (clean.length === 0) return null;
  return clean.reduce((sum, value) => sum + value, 0) / clean.length;
}

export function latestValue<T, K extends keyof T>(
  rows: T[],
  key: K,
): { row: T; value: NonNullable<T[K]> } | null {
  for (let index = rows.length - 1; index >= 0; index -= 1) {
    const value = rows[index][key];
    if (value !== null && value !== undefined && value !== "") {
      return { row: rows[index], value: value as NonNullable<T[K]> };
    }
  }
  return null;
}

export function latestReading<T extends object>(
  rows: T[],
  key: keyof T,
): { row: T; value: number } | null {
  for (let index = rows.length - 1; index >= 0; index -= 1) {
    const value = rows[index][key];
    if (typeof value === "number" && Number.isFinite(value)) {
      return { row: rows[index], value };
    }
  }
  return null;
}

export function recoverySentence(score: number | null): string {
  if (score === null) return "No readiness score in this sync.";
  if (score >= 67) return "You’re ready for a normal day.";
  if (score >= 34) return "Take it steady today.";
  return "Prioritise recovery today.";
}

export function recoveryNote(score: number | null): string {
  if (score === null) {
    return "Your strap did not report a readiness score for this day.";
  }
  if (score >= 67) {
    return "A higher readiness signal. Normal activity is reasonable if you feel well.";
  }
  if (score >= 34) {
    return "A middling readiness signal. Keep the load moderate and see how you feel.";
  }
  return "A lower readiness signal. Lighter movement and more rest may feel better.";
}

export function stressBand(score: number | null): "low" | "moderate" | "high" | null {
  if (score === null || !Number.isFinite(score)) return null;
  if (score < 1) return "low";
  if (score < 2) return "moderate";
  return "high";
}
