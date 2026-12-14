import { cn } from "@/lib/cn";
import { formatDay, formatMinutes, mean } from "@/lib/format";
import type { DailyMetric } from "@/lib/types";

export function TrendChart({
  data,
  className,
}: {
  data: DailyMetric[];
  className?: string;
}) {
  const rows = data.slice(-14);
  const width = 760;
  const height = 150;
  const slot = width / Math.max(rows.length, 1);
  const barWidth = Math.min(26, slot * 0.56);
  const baseline = 124;

  const sleep = rows
    .map((row, index) => ({ value: row.sleepTotalMin, index }))
    .filter(
      (item): item is { value: number; index: number } =>
        typeof item.value === "number" && Number.isFinite(item.value),
    );
  const heart = rows
    .map((row, index) => ({ value: row.rhr, index }))
    .filter(
      (item): item is { value: number; index: number } =>
        typeof item.value === "number" && Number.isFinite(item.value),
    );

  if (sleep.length < 2 && heart.length < 2) {
    return (
      <div
        className={cn(
          "grid h-[150px] place-items-center rounded-2xl border border-dashed border-line bg-surface-2/50 text-[11px] text-mauve",
          className,
        )}
      >
        Not enough sleep or heart-rate readings for a trend.
      </div>
    );
  }

  const sleepMax = Math.max(...sleep.map((item) => item.value), 480);
  const heartValues = heart.map((item) => item.value);
  const heartLow =
    heartValues.length > 0 ? Math.min(...heartValues) - 4 : 45;
  const heartHigh =
    heartValues.length > 0 ? Math.max(...heartValues) + 4 : 65;
  const heartSpan = heartHigh - heartLow || 1;

  const heartPoints = heart.map((item) => ({
    ...item,
    x: item.index * slot + slot / 2,
    y: 118 - ((item.value - heartLow) / heartSpan) * 92,
  }));

  const heartSegments: Array<typeof heartPoints> = [];
  let current: typeof heartPoints = [];
  for (let index = 0; index < heartPoints.length; index += 1) {
    const point = heartPoints[index];
    const previous = heartPoints[index - 1];
    if (previous && point.index !== previous.index + 1) {
      if (current.length > 0) heartSegments.push(current);
      current = [];
    }
    current.push(point);
  }
  if (current.length > 0) heartSegments.push(current);

  const sleepAverage = mean(sleep.map((item) => item.value));
  const heartAverage = mean(heartValues);

  return (
    <div className={cn("w-full", className)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[9.5px] text-mauve">
        {sleep.length > 0 ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-[2px] bg-rose" />
            Sleep
            {sleepAverage !== null ? (
              <span className="text-faint">avg {formatMinutes(sleepAverage)}</span>
            ) : null}
          </span>
        ) : null}
        {heart.length > 0 ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-[2px] bg-lavender" />
            Resting HR
            {heartAverage !== null ? (
              <span className="text-faint">avg {Math.round(heartAverage)} bpm</span>
            ) : null}
          </span>
        ) : null}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="mt-2 h-[150px] w-full"
        role="img"
        aria-label={`Fourteen day trend. Sleep: ${sleep
          .map((item) => `${formatDay(rows[item.index].day)} ${formatMinutes(item.value)}`)
          .join(", ")}. Resting heart rate: ${heart
          .map((item) => `${formatDay(rows[item.index].day)} ${Math.round(item.value)} bpm`)
          .join(", ")}.`}
      >
        {[30, 60, 90].map((y) => (
          <line
            key={y}
            x1={0}
            x2={width}
            y1={y}
            y2={y}
            stroke="var(--color-line)"
            strokeDasharray="2 5"
          />
        ))}

        {sleep.map((item) => {
          const barHeight = Math.max(1, (item.value / sleepMax) * 86);
          return (
            <rect
              key={`sleep-${rows[item.index].day}`}
              x={item.index * slot + (slot - barWidth) / 2}
              y={baseline - barHeight}
              width={barWidth}
              height={barHeight}
              rx={5}
              fill="var(--color-blush)"
            >
              <title>{`${formatDay(rows[item.index].day)} · ${formatMinutes(item.value)} asleep`}</title>
            </rect>
          );
        })}

        {heartSegments.map((segment, index) => {
          const path = segment
            .map(
              (point, pointIndex) =>
                `${pointIndex === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`,
            )
            .join(" ");
          return (
            <g key={`heart-${index}`}>
              {segment.length > 1 ? (
                <path
                  d={path}
                  fill="none"
                  stroke="var(--color-lavender)"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
              {segment.map((point) => (
                <circle
                  key={`heart-${rows[point.index].day}`}
                  cx={point.x}
                  cy={point.y}
                  r={2.6}
                  fill="var(--color-lavender)"
                >
                  <title>{`${formatDay(rows[point.index].day)} · resting ${Math.round(point.value)} bpm`}</title>
                </circle>
              ))}
            </g>
          );
        })}
      </svg>

      <div className="mt-1 flex items-center justify-between gap-3 text-[9.5px] text-faint">
        <span>{rows[0] ? formatDay(rows[0].day) : ""}</span>
        <span className="text-right">
          {rows[rows.length - 1] ? formatDay(rows[rows.length - 1].day) : ""}
        </span>
      </div>
    </div>
  );
}
