import { cn } from "@/lib/cn";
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
  const barWidth = 26;
  const gap = (width - rows.length * barWidth) / Math.max(rows.length - 1, 1);
  const sleepMax = Math.max(...rows.map((row) => row.sleepTotalMin ?? 0), 600);
  const hrs = rows
    .map((row) => row.rhr)
    .filter((value): value is number => typeof value === "number");
  const hrMin = Math.min(...hrs, 45);
  const hrMax = Math.max(...hrs, 65);
  const hrSpan = hrMax - hrMin || 1;

  const hrPoints = rows.map((row, index) => {
    const x = index * (barWidth + gap) + barWidth / 2;
    const value = row.rhr ?? hrMin;
    const y = 118 - ((value - hrMin) / hrSpan) * 58;
    return [x, y] as const;
  });

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={cn("h-[150px] w-full", className)}
      role="img"
      aria-label="Fourteen day sleep and resting heart rate trend"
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
      {rows.map((row, index) => {
        const sleep = row.sleepTotalMin ?? 0;
        const barHeight = Math.max(8, (sleep / sleepMax) * 92);
        return (
          <rect
            key={row.day}
            x={index * (barWidth + gap)}
            y={124 - barHeight}
            width={barWidth}
            height={barHeight}
            rx={6}
            fill="var(--color-blush)"
          />
        );
      })}
      <path
        d={hrPoints
          .map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
          .join(" ")}
        fill="none"
        stroke="var(--color-lavender)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {hrPoints.map(([x, y], index) =>
        index % 3 === 0 || index === hrPoints.length - 1 ? (
          <circle
            key={rows[index]?.day ?? index}
            cx={x}
            cy={y}
            r={2.4}
            fill="var(--color-lavender)"
          />
        ) : null,
      )}
    </svg>
  );
}
