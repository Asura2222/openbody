import Link from "next/link";
import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { Sparkline } from "@/components/ui/sparkline";
import { formatMinutes, latestReading, latestValue, mean } from "@/lib/format";
import type { DailyMetric } from "@/lib/types";

function titleCase(value: string | null): string {
  if (!value) return "—";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function VitalCard({
  href,
  label,
  icon,
  value,
  suffix,
  note,
  children,
}: {
  href: string;
  label: string;
  icon: IconName;
  value: ReactNode;
  suffix?: string;
  note: string;
  children?: ReactNode;
}) {
  return (
    <Link href={href} className="block" aria-label={`Open ${label.toLowerCase()} details`}>
      <Card className="flex min-w-0 flex-col gap-2 p-4 transition hover:border-rose/40">
        <div className="flex items-center justify-between">
          <span className="text-[10.5px] font-medium text-mauve">{label}</span>
          <span className="grid size-7 place-items-center rounded-[9px] bg-surface-2 text-plum">
            <Icon name={icon} className="size-4" />
          </span>
        </div>
        <div className="text-[28px] font-semibold leading-none tracking-[-0.05em] tabular">
          {value}{" "}
          {suffix ? (
            <span className="text-xs font-medium text-mauve">{suffix}</span>
          ) : null}
        </div>
        <p className="min-h-[28px] text-[10.5px] leading-snug text-mauve">{note}</p>
        <div className="mt-auto">{children}</div>
      </Card>
    </Link>
  );
}

export function Vitals({ daily }: { daily: DailyMetric[] }) {
  const sleep = latestReading(daily, "sleepTotalMin");
  const rhr = latestReading(daily, "rhr");
  const hrv = latestReading(daily, "hrv");
  const strain = latestReading(daily, "strain");
  const stress = latestValue(daily, "stress");
  const resilience = latestValue(daily, "resilience");

  const cards: ReactNode[] = [];

  if (sleep) {
    const efficiency =
      typeof sleep.row.sleepEfficiency === "number"
        ? Math.round(sleep.row.sleepEfficiency)
        : null;
    cards.push(
      <VitalCard
        key="sleep"
        href="/metrics/sleep"
        label="Sleep"
        icon="moon"
        value={formatMinutes(sleep.value)}
        note={
          efficiency !== null
            ? `${efficiency}% sleep efficiency`
            : "Total time asleep"
        }
      >
        <Sparkline values={daily.map((row) => row.sleepTotalMin)} className="mt-auto h-6" />
      </VitalCard>,
    );
  }

  if (rhr) {
    const index = daily.indexOf(rhr.row);
    const baseline = mean(daily.slice(0, index).map((row) => row.rhr));
    const diff = baseline === null ? null : rhr.value - baseline;
    const difference =
      diff === null ? null : Math.round(Math.abs(diff));
    cards.push(
      <VitalCard
        key="rhr"
        href="/metrics/heart-rate"
        label="Heart rate"
        icon="heart"
        value={Math.round(rhr.value)}
        suffix="bpm"
        note={
          difference === null
            ? "Resting heart rate"
            : difference === 0
              ? "Resting · in line with your normal"
              : `Resting · ${difference} bpm ${diff! > 0 ? "above" : "below"} your normal`
        }
      >
        <Sparkline
          values={daily.map((row) => row.rhr)}
          stroke="var(--color-lavender)"
          className="mt-auto h-6"
        />
      </VitalCard>,
    );
  }

  if (hrv) {
    const average = mean(daily.map((row) => row.hrv));
    cards.push(
      <VitalCard
        key="hrv"
        href="/metrics/hrv"
        label="HRV"
        icon="wave"
        value={Math.round(hrv.value)}
        suffix="ms"
        note={
          average === null
            ? "Heart rate variability"
            : `14-day average ${Math.round(average)} ms`
        }
      >
        <Sparkline
          values={daily.map((row) => row.hrv)}
          stroke="var(--color-lavender)"
          className="mt-auto h-6"
        />
      </VitalCard>,
    );
  }

  if (strain) {
    const average = mean(daily.map((row) => row.strain));
    cards.push(
      <VitalCard
        key="strain"
        href="/metrics/strain"
        label="Strain"
        icon="bolt"
        value={strain.value.toFixed(1)}
        suffix="/21"
        note={
          average === null
            ? "Daily cardiovascular load"
            : `14-day average ${average.toFixed(1)}`
        }
      >
        <Sparkline
          values={daily.map((row) => row.strain)}
          stroke="var(--color-rose)"
          fill="var(--color-rose-soft)"
          className="mt-auto h-6"
        />
      </VitalCard>,
    );
  }

  if (stress) {
    const level = stress.value;
    const width = level === "high" ? 5 : level === "low" ? 1 : 3;
    cards.push(
      <VitalCard
        key="stress"
        href="/metrics/stress"
        label="Stress"
        icon="wave"
        value={titleCase(level)}
        note="Reported daily stress level"
      >
        <div className="mt-auto flex gap-1" aria-hidden="true">
          {Array.from({ length: 5 }, (_, index) => (
            <span
              key={index}
              className={
                index < width
                  ? "h-1.5 flex-1 rounded-full bg-rose"
                  : "h-1.5 flex-1 rounded-full bg-surface-3"
              }
            />
          ))}
        </div>
      </VitalCard>,
    );
  }

  if (resilience) {
    const level = resilience.value;
    const width = level === "high" ? 3 : level === "low" ? 1 : 2;
    cards.push(
      <VitalCard
        key="resilience"
        href="/metrics/resilience"
        label="Resilience"
        icon="up"
        value={titleCase(level)}
        note="Seven-day stress response signal"
      >
        <div className="mt-auto flex gap-1" aria-hidden="true">
          {Array.from({ length: 3 }, (_, index) => (
            <span
              key={index}
              className={
                index < width
                  ? "h-1.5 flex-1 rounded-full bg-sage"
                  : "h-1.5 flex-1 rounded-full bg-surface-3"
              }
            />
          ))}
        </div>
      </VitalCard>,
    );
  }

  if (cards.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
      {cards.slice(0, 4)}
    </div>
  );
}
