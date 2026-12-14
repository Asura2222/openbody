import Link from "next/link";

import { Icon } from "@/components/icons";
import { formatDay, formatMinutes, mean } from "@/lib/format";
import type { DailyMetric, SleepSession } from "@/lib/types";

type Unit =
  | "score"
  | "ms"
  | "bpm"
  | "breaths"
  | "percent"
  | "celsius"
  | "minutes"
  | "strain"
  | "steps"
  | "kcal"
  | "level";

type Metric = {
  label: string;
  value: number | string | null;
  unit: Unit;
  sub: string;
  href: string;
};

function formatValue(value: number | string | null, unit: Unit): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }
  if (!Number.isFinite(value)) return "—";
  switch (unit) {
    case "score":
      return `${Math.round(value)}/100`;
    case "minutes":
      return formatMinutes(value);
    case "celsius":
      return `${value >= 0 ? "+" : ""}${value.toFixed(1)}`;
    case "strain":
      return value.toFixed(1);
    case "steps":
    case "kcal":
      return Math.round(value).toLocaleString();
    case "level":
      return "—";
    default:
      return `${Math.round(value)}`;
  }
}

function unitLabel(unit: Unit): string {
  switch (unit) {
    case "score":
    case "minutes":
    case "level":
      return "";
    case "ms":
      return "ms";
    case "bpm":
      return "bpm";
    case "breaths":
      return "br/min";
    case "percent":
      return "%";
    case "celsius":
      return "°C";
    case "strain":
      return "/21";
    case "steps":
      return "steps";
    case "kcal":
      return "kcal";
  }
}

function averageLabel(averageValue: number | null, unit: Unit): string {
  if (averageValue === null) return "no 14-day baseline";
  const value = formatValue(averageValue, unit);
  const suffix = unitLabel(unit);
  return `14d avg ${value}${suffix ? ` ${suffix}` : ""}`;
}

export function AdvancedMetrics({
  daily,
  sleep,
}: {
  daily: DailyMetric[];
  sleep: SleepSession | undefined;
}) {
  const latest = daily.at(-1);
  if (!latest) return null;

  const window = daily.slice(-14);
  const avg = (key: keyof DailyMetric) =>
    mean(window.map((row) => row[key] as number | null));
  const day = formatDay(latest.day);
  const sleepNight = sleep ? formatDay(sleep.night) : null;

  const groups: Array<{ title: string; metrics: Metric[] }> = [
    {
      title: "Heart & recovery",
      metrics: [
        {
          label: "Readiness",
          value: latest.recovery,
          unit: "score",
          sub: day,
          href: "/metrics/readiness",
        },
        {
          label: "HRV",
          value: latest.hrv,
          unit: "ms",
          sub: averageLabel(avg("hrv"), "ms"),
          href: "/metrics/hrv",
        },
        {
          label: "Resting HR",
          value: latest.rhr,
          unit: "bpm",
          sub: averageLabel(avg("rhr"), "bpm"),
          href: "/metrics/heart-rate",
        },
        {
          label: "Respiratory",
          value: latest.respRate,
          unit: "breaths",
          sub: averageLabel(avg("respRate"), "breaths"),
          href: "/metrics/respiratory",
        },
        {
          label: "Blood oxygen",
          value: latest.spo2,
          unit: "percent",
          sub: averageLabel(avg("spo2"), "percent"),
          href: "/metrics/spo2",
        },
        {
          label: "Skin temp Δ",
          value: latest.skinTemp,
          unit: "celsius",
          sub: averageLabel(avg("skinTemp"), "celsius"),
          href: "/metrics/skin-temp",
        },
        {
          label: "Stress",
          value: latest.stress,
          unit: "level",
          sub: "latest reading",
          href: "/metrics/stress",
        },
        {
          label: "Resilience",
          value: latest.resilience,
          unit: "level",
          sub: "latest reading",
          href: "/metrics/resilience",
        },
      ],
    },
    {
      title: "Sleep",
      metrics: [
        {
          label: "Total sleep",
          value: latest.sleepTotalMin,
          unit: "minutes",
          sub: averageLabel(avg("sleepTotalMin"), "minutes"),
          href: "/metrics/sleep",
        },
        {
          label: "Efficiency",
          value: latest.sleepEfficiency,
          unit: "percent",
          sub: averageLabel(avg("sleepEfficiency"), "percent"),
          href: "/metrics/sleep",
        },
        {
          label: "Sleep need",
          value: latest.sleepNeedMin,
          unit: "minutes",
          sub: "your strap’s estimate",
          href: "/metrics/sleep",
        },
        {
          label: "Deep",
          value: sleep?.deepMin ?? null,
          unit: "minutes",
          sub: sleepNight ? `night of ${sleepNight}` : "latest sleep",
          href: "/metrics/sleep",
        },
        {
          label: "REM",
          value: sleep?.remMin ?? null,
          unit: "minutes",
          sub: sleepNight ? `night of ${sleepNight}` : "latest sleep",
          href: "/metrics/sleep",
        },
        {
          label: "Light",
          value: sleep?.lightMin ?? null,
          unit: "minutes",
          sub: sleepNight ? `night of ${sleepNight}` : "latest sleep",
          href: "/metrics/sleep",
        },
        {
          label: "Awake",
          value: sleep?.awakeMin ?? null,
          unit: "minutes",
          sub: sleepNight ? `night of ${sleepNight}` : "latest sleep",
          href: "/metrics/sleep",
        },
      ],
    },
    {
      title: "Load & activity",
      metrics: [
        {
          label: "Strain",
          value: latest.strain,
          unit: "strain",
          sub: averageLabel(avg("strain"), "strain"),
          href: "/metrics/strain",
        },
        {
          label: "Steps",
          value: latest.steps,
          unit: "steps",
          sub: averageLabel(avg("steps"), "steps"),
          href: "/metrics/steps",
        },
        {
          label: "Energy (est.)",
          value: latest.activeKcal,
          unit: "kcal",
          sub: averageLabel(avg("activeKcal"), "kcal"),
          href: "/metrics/calories",
        },
      ],
    },
  ];

  const availableGroups = groups
    .map((group) => ({
      title: group.title,
      metrics: group.metrics.filter(
        (metric) =>
          metric.value !== null &&
          metric.value !== undefined &&
          (typeof metric.value !== "number" || Number.isFinite(metric.value)),
      ),
    }))
    .filter((group) => group.metrics.length > 0);

  if (availableGroups.length === 0) return null;

  return (
    <details className="group mt-2.5 rounded-2xl border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3.5 text-[11.5px] font-semibold text-mauve [&::-webkit-details-marker]:hidden">
        <Icon name="info" className="size-3.5" />
        <span>
          Advanced numbers
          <span className="ml-2 hidden font-normal text-faint sm:inline">
            every metric in this sync
          </span>
        </span>
        <Icon
          name="chev"
          className="ml-auto size-3.5 transition group-open:rotate-90"
        />
      </summary>

      <div className="space-y-3.5 px-4 pb-4">
        {availableGroups.map((group) => (
          <div key={group.title}>
            <div className="mb-1.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-mauve">
              {group.title}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
              {group.metrics.map((metric) => (
                <Link
                  key={metric.label}
                  href={metric.href}
                  className="block min-w-0 rounded-xl border border-line/70 bg-surface-2 p-2.5 transition hover:border-rose/40"
                >
                  <div className="truncate font-mono text-[8.5px] uppercase tracking-[0.1em] text-mauve">
                    {metric.label}
                  </div>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-[17px] font-semibold leading-none tracking-[-0.03em] tabular">
                      {formatValue(metric.value, metric.unit)}
                    </span>
                    {unitLabel(metric.unit) ? (
                      <span className="text-[9px] font-medium text-mauve">
                        {unitLabel(metric.unit)}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1 truncate text-[9px] leading-snug text-faint">
                    {metric.sub}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}

        <p className="flex items-start gap-2 border-t border-line pt-3 text-[9.5px] leading-relaxed text-faint">
          <Icon name="shield" className="mt-0.5 size-3 shrink-0" />
          Raw data stays on your Mac. Only daily summaries sync. These are
          approximations, not medical advice.
        </p>
      </div>
    </details>
  );
}
