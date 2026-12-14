import Link from "next/link";

import { Icon } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { Sparkline } from "@/components/ui/sparkline";
import type { DailyMetric } from "@/lib/types";

function formatMinutes(minutes: number | null): string {
  if (!minutes) return "—";
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return `${hours}h ${String(mins).padStart(2, "0")}m`;
}

function average(values: Array<number | null>): number | null {
  const clean = values.filter((value): value is number => typeof value === "number");
  if (clean.length === 0) return null;
  return clean.reduce((sum, value) => sum + value, 0) / clean.length;
}

function titleCase(value: string | null): string {
  if (!value) return "—";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function Vitals({ daily }: { daily: DailyMetric[] }) {
  const latest = daily.at(-1);
  if (!latest) return null;

  const sleepValues = daily.map((row) => row.sleepTotalMin ?? 0);
  const rhrValues = daily.map((row) => row.rhr ?? 0);
  const recoveryValues = daily.map((row) => row.recovery ?? 0);
  const sleepPercent =
    latest.sleepTotalMin && latest.sleepNeedMin
      ? Math.round((latest.sleepTotalMin / latest.sleepNeedMin) * 100)
      : null;
  const baselineRhr = average(daily.slice(0, -1).map((row) => row.rhr));
  const rhrDiff =
    latest.rhr !== null && baselineRhr !== null ? latest.rhr - baselineRhr : null;
  const stressScore =
    latest.stress === "low" ? 1 : latest.stress === "high" ? 5 : 3;

  return (
    <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
      <Link href="/metrics/sleep" className="block" aria-label="Open sleep details">
        <Card className="flex min-w-0 flex-col gap-2 p-4 transition hover:border-rose/40">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-medium text-mauve">Sleep</span>
            <span className="grid size-7 place-items-center rounded-[9px] bg-surface-2 text-plum">
              <Icon name="moon" className="size-4" />
            </span>
          </div>
          <div className="text-[28px] font-semibold leading-none tracking-[-0.05em] tabular">
            {formatMinutes(latest.sleepTotalMin)}
          </div>
          <p className="min-h-[28px] text-[10.5px] leading-snug text-mauve">
            {sleepPercent !== null ? `Good · ${sleepPercent}% of your need` : "No sleep data"}
          </p>
          <Sparkline values={sleepValues} className="mt-auto h-6" />
        </Card>
      </Link>

      <Link href="/metrics/heart-rate" className="block" aria-label="Open heart rate details">
        <Card className="flex min-w-0 flex-col gap-2 p-4 transition hover:border-rose/40">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-medium text-mauve">Heart rate</span>
            <span className="grid size-7 place-items-center rounded-[9px] bg-surface-2 text-plum">
              <Icon name="heart" className="size-4" />
            </span>
          </div>
          <div className="text-[28px] font-semibold leading-none tracking-[-0.05em] tabular">
            {latest.rhr ?? "—"} <span className="text-xs font-medium text-mauve">bpm</span>
          </div>
          <p className="min-h-[28px] text-[10.5px] leading-snug text-mauve">
            {rhrDiff !== null
              ? rhrDiff === 0
                ? "Resting · in line with your normal"
                : `Resting · ${Math.abs(rhrDiff).toFixed(0)} bpm ${rhrDiff > 0 ? "above" : "below"} your normal`
              : "Resting heart rate"}
          </p>
          <Sparkline
            values={rhrValues}
            stroke="var(--color-lavender)"
            className="mt-auto h-6"
          />
        </Card>
      </Link>

      <Link href="/metrics/stress" className="block" aria-label="Open stress details">
        <Card className="flex min-w-0 flex-col gap-2 p-4 transition hover:border-rose/40">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-medium text-mauve">Stress</span>
            <span className="grid size-7 place-items-center rounded-[9px] bg-surface-2 text-plum">
              <Icon name="wave" className="size-4" />
            </span>
          </div>
          <div className="text-[24px] font-semibold leading-none tracking-[-0.04em]">
            {titleCase(latest.stress)}
          </div>
          <p className="min-h-[28px] text-[10.5px] leading-snug text-mauve">
            {latest.stress === "high"
              ? "A high day. Keep the load light."
              : latest.stress === "low"
                ? "A calm day. Nothing spiking."
                : "A normal day. No big spikes."}
          </p>
          <div className="mt-auto flex gap-1">
            {Array.from({ length: 5 }, (_, index) => (
              <span
                key={index}
                className={
                  index < stressScore
                    ? "h-1.5 flex-1 rounded-full bg-rose"
                    : "h-1.5 flex-1 rounded-full bg-surface-3"
                }
              />
            ))}
          </div>
        </Card>
      </Link>

      <Link href="/metrics/resilience" className="block" aria-label="Open resilience details">
        <Card className="flex min-w-0 flex-col gap-2 p-4 transition hover:border-rose/40">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-medium text-mauve">Resilience</span>
            <span className="grid size-7 place-items-center rounded-[9px] bg-surface-2 text-plum">
              <Icon name="up" className="size-4" />
            </span>
          </div>
          <div className="text-[24px] font-semibold leading-none tracking-[-0.04em]">
            {titleCase(latest.resilience)}
          </div>
          <p className="min-h-[28px] text-[10.5px] leading-snug text-mauve">
            {latest.resilience === "high"
              ? "Trending up over 7 days"
              : latest.resilience === "low"
                ? "Trending down over 7 days"
                : "Holding steady"}
          </p>
          <Sparkline
            values={recoveryValues}
            stroke="var(--color-sage)"
            fill="var(--color-sage-soft)"
            className="mt-auto h-6"
          />
        </Card>
      </Link>
    </div>
  );
}
