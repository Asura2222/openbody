import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { AskChips } from "@/components/ask-chips";
import { Icon, type IconName } from "@/components/icons";
import { MetricChart } from "@/components/metric-chart";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { latestReading, latestValue, recentDays } from "@/lib/format";
import { getCurrentUserId } from "@/lib/current-user";
import { emptySnapshot, readSnapshotForUser } from "@/lib/store";
import type { DailyMetric, SleepSession } from "@/lib/types";

export const dynamic = "force-dynamic";

type Level = "low" | "moderate" | "high";

type NumericUnit =
  | "score"
  | "minutes"
  | "ms"
  | "bpm"
  | "breaths"
  | "percent"
  | "celsius"
  | "strain"
  | "steps"
  | "kcal";

type NumericKey =
  | "recovery"
  | "sleepTotalMin"
  | "hrv"
  | "rhr"
  | "respRate"
  | "spo2"
  | "skinTemp"
  | "strain"
  | "steps"
  | "activeKcal";

type LevelKey = "stress" | "resilience";

type NumericMetricDef = {
  kind: "numeric";
  label: string;
  eyebrow: string;
  description: string;
  key: NumericKey;
  unit: NumericUnit;
  icon: IconName;
  tone: BadgeTone;
  stroke: string;
  fill: string;
};

type LevelMetricDef = {
  kind: "level";
  label: string;
  eyebrow: string;
  description: string;
  key: LevelKey;
  icon: IconName;
  tone: BadgeTone;
};

type MetricDef = NumericMetricDef | LevelMetricDef;

const METRICS: Record<string, MetricDef | undefined> = {
  readiness: {
    kind: "numeric",
    label: "Readiness",
    eyebrow: "Recovery",
    description:
      "How ready your body looks today, based on your sleep, heart rate variability, resting heart rate, and recent strain. A higher score means more room to push.",
    key: "recovery",
    unit: "score",
    icon: "spark",
    tone: "rose",
    stroke: "var(--color-rose)",
    fill: "var(--color-rose)",
  },
  sleep: {
    kind: "numeric",
    label: "Sleep",
    eyebrow: "Nightly",
    description:
      "Total time asleep each night, measured by your strap from when you fall asleep to when you wake.",
    key: "sleepTotalMin",
    unit: "minutes",
    icon: "moon",
    tone: "lavender",
    stroke: "var(--color-lavender)",
    fill: "var(--color-lavender)",
  },
  "heart-rate": {
    kind: "numeric",
    label: "Resting heart rate",
    eyebrow: "Heart",
    description:
      "The lowest steady rate your strap records while you are still. Lower usually means more recovered.",
    key: "rhr",
    unit: "bpm",
    icon: "heart",
    tone: "rose",
    stroke: "var(--color-rose)",
    fill: "var(--color-rose)",
  },
  stress: {
    kind: "level",
    label: "Stress",
    eyebrow: "Recovery",
    description:
      "A daily read on the physiological stress your strap picked up, grouped into low, moderate, or high.",
    key: "stress",
    icon: "wave",
    tone: "rose",
  },
  resilience: {
    kind: "level",
    label: "Resilience",
    eyebrow: "Recovery",
    description:
      "How steadily you are handling stress over time, based on your recovery, heart rate variability, and resting heart rate.",
    key: "resilience",
    icon: "up",
    tone: "sage",
  },
  hrv: {
    kind: "numeric",
    label: "HRV",
    eyebrow: "Heart",
    description:
      "The variation between heartbeats, in milliseconds. Higher usually means your nervous system is more recovered.",
    key: "hrv",
    unit: "ms",
    icon: "wave",
    tone: "lavender",
    stroke: "var(--color-lavender)",
    fill: "var(--color-lavender)",
  },
  respiratory: {
    kind: "numeric",
    label: "Respiratory rate",
    eyebrow: "Sleep",
    description:
      "Breaths per minute while you sleep. What matters most is what is normal for you.",
    key: "respRate",
    unit: "breaths",
    icon: "wave",
    tone: "lavender",
    stroke: "var(--color-lavender)",
    fill: "var(--color-lavender)",
  },
  spo2: {
    kind: "numeric",
    label: "Blood oxygen",
    eyebrow: "Sleep",
    description:
      "Blood oxygen saturation while you sleep, shown as a percentage.",
    key: "spo2",
    unit: "percent",
    icon: "heart",
    tone: "sage",
    stroke: "var(--color-sage)",
    fill: "var(--color-sage)",
  },
  "skin-temp": {
    kind: "numeric",
    label: "Skin temperature",
    eyebrow: "Sleep",
    description:
      "Skin temperature during sleep, shown relative to your usual baseline in degrees Celsius. A small shift is normal; a sustained change is worth noticing.",
    key: "skinTemp",
    unit: "celsius",
    icon: "spark",
    tone: "rose",
    stroke: "var(--color-rose)",
    fill: "var(--color-rose)",
  },
  strain: {
    kind: "numeric",
    label: "Strain",
    eyebrow: "Load",
    description:
      "Cardiovascular load for the day on a 0–21 scale. Higher means more work.",
    key: "strain",
    unit: "strain",
    icon: "bolt",
    tone: "rose",
    stroke: "var(--color-rose)",
    fill: "var(--color-rose)",
  },
  steps: {
    kind: "numeric",
    label: "Steps",
    eyebrow: "Activity",
    description: "Steps your strap counted through the day.",
    key: "steps",
    unit: "steps",
    icon: "up",
    tone: "sage",
    stroke: "var(--color-sage)",
    fill: "var(--color-sage)",
  },
  calories: {
    kind: "numeric",
    label: "Energy estimate",
    eyebrow: "Activity",
    description:
      "A whole-day energy estimate from your strap. It is an estimate, not a food log or a precise calorie count.",
    key: "activeKcal",
    unit: "kcal",
    icon: "bolt",
    tone: "rose",
    stroke: "var(--color-rose)",
    fill: "var(--color-rose)",
  },
};

const LEVEL_ORDER: Level[] = ["low", "moderate", "high"];

const LEVEL_LABEL: Record<Level, string> = {
  low: "Low",
  moderate: "Moderate",
  high: "High",
};

const LEVEL_SWATCH: Record<Level, string> = {
  low: "bg-sage",
  moderate: "bg-rose",
  high: "bg-rose-ink",
};

function formatMinutes(minutes: number): string {
  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  if (hours === 0) return `${mins}m`;
  return `${hours}h ${String(mins).padStart(2, "0")}m`;
}

function formatStat(value: number | null, unit: NumericUnit): string {
  if (value === null || !Number.isFinite(value)) return "—";
  switch (unit) {
    case "score":
      return `${Math.round(value)}/100`;
    case "minutes":
      return formatMinutes(value);
    case "ms":
      return `${Math.round(value)} ms`;
    case "bpm":
      return `${Math.round(value)} bpm`;
    case "breaths":
      return `${value.toFixed(1)} br/min`;
    case "percent":
      return `${Math.round(value)}%`;
    case "celsius":
      return `${value >= 0 ? "+" : ""}${value.toFixed(1)} °C`;
    case "strain":
      return value.toFixed(1);
    case "steps":
      return Math.round(value).toLocaleString("en-US");
    case "kcal":
      return `${Math.round(value).toLocaleString("en-US")} kcal`;
  }
}

function bigNumeric(
  value: number | null,
  unit: NumericUnit,
): { main: string; suffix: string | null } {
  if (value === null || !Number.isFinite(value)) {
    return { main: "—", suffix: null };
  }
  switch (unit) {
    case "score":
      return { main: `${Math.round(value)}`, suffix: "/100" };
    case "minutes":
      return { main: formatMinutes(value), suffix: null };
    case "ms":
      return { main: `${Math.round(value)}`, suffix: "ms" };
    case "bpm":
      return { main: `${Math.round(value)}`, suffix: "bpm" };
    case "breaths":
      return { main: value.toFixed(1), suffix: "br/min" };
    case "percent":
      return { main: `${Math.round(value)}`, suffix: "%" };
    case "celsius":
      return {
        main: `${value >= 0 ? "+" : ""}${value.toFixed(1)}`,
        suffix: "°C",
      };
    case "strain":
      return { main: value.toFixed(1), suffix: "/21" };
    case "steps":
      return {
        main: Math.round(value).toLocaleString("en-US"),
        suffix: "steps",
      };
    case "kcal":
      return {
        main: Math.round(value).toLocaleString("en-US"),
        suffix: "kcal",
      };
  }
}

function dayLabel(day: string): string {
  const date = new Date(`${day}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return day;
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

function lowerFirst(label: string): string {
  if (label === label.toUpperCase()) return label;
  return `${label.charAt(0).toLowerCase()}${label.slice(1)}`;
}

function isNumber(value: number | null): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function StatGrid({
  stats,
}: {
  stats: Array<{
    label: string;
    value: string;
    hint: string;
    muted?: boolean;
  }>;
}) {
  return (
    <Card className="mt-2.5 grid grid-cols-2 gap-2 p-3 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="min-w-0 rounded-2xl border border-line/70 bg-surface-2/60 p-3"
        >
          <div className="truncate font-mono text-[8.5px] uppercase tracking-[0.11em] text-mauve">
            {stat.label}
          </div>
          <div
            className={cn(
              "mt-1.5 truncate text-[18px] font-semibold leading-none tracking-[-0.03em] tabular",
              stat.muted ? "text-faint" : "text-plum",
            )}
          >
            {stat.value}
          </div>
          <div className="mt-1.5 truncate text-[9px] leading-snug text-faint">
            {stat.hint}
          </div>
        </div>
      ))}
    </Card>
  );
}

function DayGrid({
  rows,
  renderValue,
  layout = "row",
}: {
  rows: DailyMetric[];
  renderValue: (row: DailyMetric) => ReactNode;
  layout?: "row" | "stack";
}) {
  const latestDay = rows.at(-1)?.day;

  return (
    <Card className="mt-2.5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-mauve">
            Last 14 days
          </div>
          <div className="mt-1 text-[13px] font-semibold tracking-[-0.01em]">
            Day by day
          </div>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 text-[12px] text-mauve">No data yet.</p>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {rows.map((row) => {
            const latest = row.day === latestDay;
            const tileClass = cn(
              "min-w-0 rounded-xl border px-3 py-2.5",
              latest
                ? "border-rose/30 bg-rose-soft/60"
                : "border-line/70 bg-surface-2/60",
            );
            const dateClass = cn(
              "flex min-w-0 items-center gap-1.5 text-[10.5px]",
              latest ? "font-semibold text-rose-ink" : "text-mauve",
            );

            if (layout === "stack") {
              return (
                <div
                  key={row.day}
                  title={dayLabel(row.day)}
                  className={tileClass}
                >
                  <div className={dateClass}>
                    {latest ? (
                      <span className="size-1 shrink-0 rounded-full bg-rose" />
                    ) : null}
                    <span className="truncate">{dayLabel(row.day)}</span>
                  </div>
                  <div className="mt-1.5 truncate text-[11.5px] font-semibold tracking-[-0.01em]">
                    {renderValue(row)}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={row.day}
                title={dayLabel(row.day)}
                className={cn(
                  tileClass,
                  "flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2",
                )}
              >
                <span className={dateClass}>
                  {latest ? (
                    <span className="size-1 shrink-0 rounded-full bg-rose" />
                  ) : null}
                  <span className="truncate">{dayLabel(row.day)}</span>
                </span>
                <span className="shrink-0 text-[12px] font-semibold tracking-[-0.01em] tabular">
                  {renderValue(row)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

function SleepCard({ session }: { session: SleepSession | undefined }) {
  if (!session) {
    return (
      <Card className="mt-2.5 p-5">
        <div className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-mauve">
          Latest sleep
        </div>
        <p className="mt-2 text-[12.5px] text-mauve">No data yet.</p>
      </Card>
    );
  }

  const stages = [
    {
      label: "Deep",
      minutes: session.deepMin,
      swatch: "bg-lavender",
    },
    { label: "REM", minutes: session.remMin, swatch: "bg-rose" },
    { label: "Light", minutes: session.lightMin, swatch: "bg-blush" },
    { label: "Awake", minutes: session.awakeMin, swatch: "bg-surface-3" },
  ];
  const stageTotal = stages.reduce((sum, stage) => sum + stage.minutes, 0);
  const start = new Date(session.start).getTime();
  const end = new Date(session.end).getTime();
  const inBedMin =
    Number.isFinite(start) && Number.isFinite(end) && end > start
      ? Math.round((end - start) / 60_000)
      : null;

  return (
    <Card className="mt-2.5 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-mauve">
            Latest sleep · night of {dayLabel(session.night)}
          </div>
          <div className="mt-1 text-[13px] font-semibold tracking-[-0.01em]">
            Sleep stages
          </div>
        </div>
        <div className="text-right">
          <div className="font-display text-[28px] leading-none tracking-[-0.04em] tabular">
            {formatMinutes(session.totalMin)}
          </div>
          <div className="mt-1 text-[10px] text-mauve">asleep</div>
        </div>
      </div>

      <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-surface-3">
        {stageTotal > 0
          ? stages.map((stage) => (
              <span
                key={stage.label}
                className={stage.swatch}
                style={{ width: `${(stage.minutes / stageTotal) * 100}%` }}
              />
            ))
          : null}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stages.map((stage) => (
          <div
            key={stage.label}
            className="min-w-0 rounded-xl border border-line/70 bg-surface-2/60 p-3"
          >
            <div className="flex items-center gap-1.5 text-[10px] text-mauve">
              <span className={cn("size-1.5 rounded-full", stage.swatch)} />
              {stage.label}
            </div>
            <div className="mt-1.5 truncate text-[17px] font-semibold leading-none tracking-[-0.03em] tabular">
              {formatMinutes(stage.minutes)}
            </div>
            <div className="mt-1 text-[9px] text-faint">
              {Math.round(stage.minutes)} min
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 text-[10px] text-mauve">
        Night of {dayLabel(session.night)} · {formatMinutes(session.totalMin)}{" "}
        asleep
        {inBedMin !== null ? ` · ${formatMinutes(inBedMin)} in bed` : ""} ·{" "}
        {Math.round(session.efficiency)}% efficiency
      </p>
    </Card>
  );
}

function HrvCard({ rows }: { rows: DailyMetric[] }) {
  const values = rows.map((row) => row.hrv).filter(isNumber);
  const average =
    values.length > 0
      ? values.reduce((sum, value) => sum + value, 0) / values.length
      : null;
  const current = latestReading(rows, "hrv");
  const latest = current?.value ?? null;

  return (
    <Card className="mt-2.5 p-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-mauve">
            Also worth watching
          </div>
          <div className="mt-1 text-[13px] font-semibold tracking-[-0.01em]">
            Heart rate variability
          </div>
          <p className="mt-1 max-w-[46ch] text-[11px] leading-relaxed text-mauve">
            The variation between heartbeats. Higher usually means you are more
            recovered.
          </p>
        </div>
        <div className="text-right">
          <div className="flex items-end justify-end gap-1.5">
            <span className="font-display text-[34px] leading-none tracking-[-0.04em] tabular">
              {latest ?? "—"}
            </span>
            {latest !== null ? (
              <span className="pb-1 text-[11px] font-medium text-mauve">ms</span>
            ) : null}
          </div>
          <div className="mt-1 text-[10px] text-mauve">
            {average !== null
              ? `14-day average ${Math.round(average)} ms`
              : "No data yet"}
          </div>
        </div>
      </div>
    </Card>
  );
}

function NumericSections({
  def,
  rows,
  lastSleep,
}: {
  def: NumericMetricDef;
  rows: DailyMetric[];
  lastSleep: SleepSession | undefined;
}) {
  const current = latestReading(rows, def.key);
  const readings = rows.map((row) => row[def.key]).filter(isNumber);

  const average =
    readings.length > 0
      ? readings.reduce((sum, value) => sum + value, 0) / readings.length
      : null;
  const min = readings.length > 0 ? Math.min(...readings) : null;
  const max = readings.length > 0 ? Math.max(...readings) : null;
  const minRow =
    min === null ? null : (rows.find((row) => row[def.key] === min) ?? null);
  const maxRow =
    max === null ? null : (rows.find((row) => row[def.key] === max) ?? null);

  const stats = [
    {
      label: "Current",
      value: formatStat(current?.value ?? null, def.unit),
      hint: current ? dayLabel(current.row.day) : "No data yet",
      muted: current === null,
    },
    {
      label: "14-day average",
      value: formatStat(average, def.unit),
      hint:
        readings.length > 0
          ? `${readings.length} ${readings.length === 1 ? "reading" : "readings"}`
          : "No data yet",
      muted: average === null,
    },
    {
      label: "14-day min",
      value: formatStat(min, def.unit),
      hint: minRow ? dayLabel(minRow.day) : "No data yet",
      muted: min === null,
    },
    {
      label: "14-day max",
      value: formatStat(max, def.unit),
      hint: maxRow ? dayLabel(maxRow.day) : "No data yet",
      muted: max === null,
    },
  ];

  const chartPoints = rows.map((row) => ({
    label: dayLabel(row.day),
    title: dayLabel(row.day),
    value: row[def.key],
  }));

  return (
    <>
      <StatGrid stats={stats} />

      <Card className="mt-2.5 p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-mauve">
              Trend
            </div>
            <div className="mt-1 text-[13px] font-semibold tracking-[-0.01em]">
              {def.label} over the last 14 days
            </div>
          </div>
          <Badge tone={def.tone}>
            {readings.length} {readings.length === 1 ? "reading" : "readings"}
          </Badge>
        </div>

        <MetricChart
          points={chartPoints}
          formatValue={(value) => formatStat(value, def.unit)}
          stroke={def.stroke}
          fill={def.fill}
          className="mt-4"
        />
      </Card>

      {def.key === "sleepTotalMin" ? <SleepCard session={lastSleep} /> : null}
      {def.key === "rhr" ? <HrvCard rows={rows} /> : null}

      <DayGrid
        rows={rows}
        renderValue={(row) => formatStat(row[def.key], def.unit)}
      />
    </>
  );
}

function LevelSections({
  def,
  rows,
}: {
  def: LevelMetricDef;
  rows: DailyMetric[];
}) {
  const levels = rows.map((row) => row[def.key]);
  const counts: Record<Level, number> = { low: 0, moderate: 0, high: 0 };

  for (const level of levels) {
    if (level) counts[level] += 1;
  }

  const total = LEVEL_ORDER.reduce((sum, level) => sum + counts[level], 0);
  const present = LEVEL_ORDER.filter((level) => counts[level] > 0);
  const maxCount = LEVEL_ORDER.reduce(
    (max, level) => Math.max(max, counts[level]),
    0,
  );
  const leaders = LEVEL_ORDER.filter((level) => counts[level] === maxCount);
  const mostCommonLabel =
    maxCount === 0
      ? "—"
      : leaders.length === 1
        ? LEVEL_LABEL[leaders[0]]
        : "Mixed";
  const mostCommonHint =
    maxCount === 0
      ? "No data yet"
      : leaders.length === 1
        ? `${maxCount} of ${total} days`
        : `${leaders.map((level) => LEVEL_LABEL[level]).join(" / ")} tied`;
  const lowest = present[0] ?? null;
  const highest = present.at(-1) ?? null;
  const currentReading = latestValue(rows, def.key);
  const current = currentReading?.value ?? null;

  const stats = [
    {
      label: "Current",
      value: current ? LEVEL_LABEL[current] : "—",
      hint: currentReading
        ? dayLabel(currentReading.row.day)
        : "No data yet",
      muted: current === null,
    },
    {
      label: "Most common",
      value: mostCommonLabel,
      hint: mostCommonHint,
      muted: maxCount === 0,
    },
    {
      label: "Lowest",
      value: lowest ? LEVEL_LABEL[lowest] : "—",
      hint: lowest ? `${counts[lowest]} ${counts[lowest] === 1 ? "day" : "days"}` : "No data yet",
      muted: lowest === null,
    },
    {
      label: "Highest",
      value: highest ? LEVEL_LABEL[highest] : "—",
      hint:
        highest
          ? `${counts[highest]} ${counts[highest] === 1 ? "day" : "days"}`
          : "No data yet",
      muted: highest === null,
    },
  ];

  return (
    <>
      <StatGrid stats={stats} />

      <Card className="mt-2.5 p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-mauve">
              Last 14 days
            </div>
            <div className="mt-1 text-[13px] font-semibold tracking-[-0.01em]">
              {def.label} level
            </div>
          </div>
          <Badge tone={def.tone}>
            {rows.length} {rows.length === 1 ? "day" : "days"}
          </Badge>
        </div>

        {rows.length === 0 ? (
          <p className="mt-4 text-[12px] text-mauve">No data yet.</p>
        ) : (
          <>
            <div className="mt-4 flex gap-1">
              {rows.map((row) => {
                const level = row[def.key];
                return (
                  <span
                    key={row.day}
                    title={`${dayLabel(row.day)}: ${
                      level ? LEVEL_LABEL[level] : "No data"
                    }`}
                    className={cn(
                      "h-4 flex-1 rounded-[4px]",
                      level ? LEVEL_SWATCH[level] : "bg-surface-3",
                    )}
                  />
                );
              })}
            </div>

            <div className="mt-1.5 flex justify-between text-[9px] text-faint">
              <span>{dayLabel(rows[0].day)}</span>
              <span>{dayLabel(rows[rows.length - 1].day)}</span>
            </div>

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-3">
              {LEVEL_ORDER.map((level) => (
                <span
                  key={level}
                  className="inline-flex items-center gap-1.5 text-[10.5px] text-mauve"
                >
                  <span
                    className={cn("size-2 rounded-[2px]", LEVEL_SWATCH[level])}
                  />
                  {LEVEL_LABEL[level]}
                  <span className="font-semibold text-plum tabular">
                    {counts[level]}
                  </span>
                  <span className="text-faint">
                    {counts[level] === 1 ? "day" : "days"}
                  </span>
                </span>
              ))}
            </div>
          </>
        )}
      </Card>

      <DayGrid
        rows={rows}
        layout="stack"
        renderValue={(row) => {
          const level = row[def.key];
          return (
            <span className="inline-flex items-center gap-1.5">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  level ? LEVEL_SWATCH[level] : "bg-surface-3",
                )}
              />
              {level ? LEVEL_LABEL[level] : "—"}
            </span>
          );
        }}
      />
    </>
  );
}

export default async function MetricDetailPage({
  params,
}: {
  params: Promise<{ metric: string }>;
}) {
  const { metric } = await params;
  const def = METRICS[metric];
  if (!def) notFound();

  const userId = await getCurrentUserId();
  const snapshot = userId ? await readSnapshotForUser(userId) : emptySnapshot();
  const rows = recentDays(snapshot.daily, 14);
  const currentReading =
    def.kind === "numeric"
      ? latestReading(rows, def.key)
      : latestValue(rows, def.key);
  const rawCurrent = currentReading?.value ?? null;
  const currentBig =
    def.kind === "numeric"
      ? bigNumeric(
          typeof rawCurrent === "number" ? rawCurrent : null,
          def.unit,
        )
      : {
          main:
            typeof rawCurrent === "string" ? LEVEL_LABEL[rawCurrent] : "—",
          suffix: null,
        };
  const currentHint = currentReading
    ? dayLabel(currentReading.row.day)
    : "No data yet";

  const prompt = `Explain my 14-day ${lowerFirst(def.label)} ${
    def.kind === "numeric" ? "trend" : "pattern"
  } in plain language. What changed and what should I watch?`;

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <Link
        href="/app"
        className="inline-flex items-center gap-1 text-[11px] font-medium text-mauve transition hover:text-plum"
      >
        <Icon name="chev" className="size-3.5 rotate-180" />
        Back to Today
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="min-w-0 max-w-[58ch]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="grid size-8 place-items-center rounded-[10px] bg-surface-2 text-plum">
              <Icon name={def.icon} className="size-4" />
            </span>
            <Badge tone={def.tone}>{def.eyebrow}</Badge>
            <span className="font-mono text-[9px] uppercase tracking-[0.13em] text-mauve">
              14-day view
            </span>
          </div>
          <h1 className="mt-2.5 font-display text-[clamp(30px,4vw,44px)] leading-none tracking-[-0.03em]">
            {def.label}
          </h1>
          <p className="mt-2 max-w-[52ch] text-[12.5px] leading-relaxed text-mauve">
            {def.description}
          </p>
        </div>

        <div className="shrink-0">
          <div className="font-mono text-[9px] uppercase tracking-[0.13em] text-mauve">
            Current
          </div>
          <div className="mt-1 flex items-end gap-1.5">
            <span
              className={cn(
                "font-display leading-[0.85] tracking-[-0.05em] tabular",
                def.kind === "level"
                  ? "text-[clamp(38px,6vw,54px)]"
                  : "text-[clamp(46px,7vw,68px)]",
                rawCurrent === null && "text-faint",
              )}
            >
              {currentBig.main}
            </span>
            {currentBig.suffix ? (
              <span className="pb-1.5 text-base font-medium text-mauve">
                {currentBig.suffix}
              </span>
            ) : null}
          </div>
          <div className="mt-1.5 text-[10.5px] text-mauve">{currentHint}</div>
        </div>
      </div>

      {def.kind === "numeric" ? (
        <NumericSections def={def} rows={rows} lastSleep={snapshot.sleep.at(-1)} />
      ) : (
        <LevelSections def={def} rows={rows} />
      )}

      <div className="mt-2.5">
        <AskChips items={[{ label: "Explain this trend", prompt }]} />
      </div>
    </div>
  );
}
