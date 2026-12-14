import { cn } from "@/lib/cn";

export type MetricChartPoint = {
  label: string;
  value: number | null;
  title?: string;
};

const WIDTH = 760;
const HEIGHT = 220;
const PAD_X = 10;
const PAD_TOP = 18;
const PAD_BOTTOM = 14;
const GRID_LINES = [0, 1, 2, 3];

type NumericPoint = MetricChartPoint & { index: number; value: number };

export function MetricChart({
  points,
  formatValue,
  stroke = "var(--color-rose)",
  fill = "var(--color-rose)",
  className,
}: {
  points: MetricChartPoint[];
  formatValue: (value: number) => string;
  stroke?: string;
  fill?: string;
  className?: string;
}) {
  const numeric = points
    .map((point, index) => ({ ...point, index }))
    .filter(
      (point): point is NumericPoint =>
        typeof point.value === "number" && Number.isFinite(point.value),
    );

  if (numeric.length === 0) {
    return (
      <div
        className={cn(
          "grid h-[200px] w-full place-items-center rounded-2xl border border-dashed border-line bg-surface-2/50 text-[12px] text-mauve",
          className,
        )}
      >
        No data yet
      </div>
    );
  }

  const values = numeric.map((point) => point.value);
  let low = Math.min(...values);
  let high = Math.max(...values);

  if (low === high) {
    const pad = Math.abs(low) * 0.1 || 1;
    low -= pad;
    high += pad;
  }

  const headroom = (high - low) * 0.18;
  const domainLow = low - headroom;
  const domainHigh = high + headroom;
  const plotWidth = WIDTH - PAD_X * 2;
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const denominator = Math.max(points.length - 1, 1);

  const coords = numeric.map((point) => {
    const x = PAD_X + (point.index / denominator) * plotWidth;
    const y =
      PAD_TOP +
      (1 - (point.value - domainLow) / (domainHigh - domainLow)) * plotHeight;
    return { ...point, x, y };
  });

  // One path per unbroken run of days. A line across a gap would imply data
  // that the strap never recorded.
  const segments: Array<typeof coords> = [];
  let current: typeof coords = [];
  for (let index = 0; index < coords.length; index += 1) {
    const point = coords[index];
    const previous = coords[index - 1];
    if (previous && point.index !== previous.index + 1) {
      if (current.length > 0) segments.push(current);
      current = [];
    }
    current.push(point);
  }
  if (current.length > 0) segments.push(current);

  const ariaLabel = `Line chart. ${points
    .map(
      (point) =>
        `${point.title ?? point.label}: ${
          point.value === null ? "no data" : formatValue(point.value)
        }`,
    )
    .join(". ")}`;

  const firstReading = numeric[0];
  const lastReading = numeric[numeric.length - 1];

  return (
    <div className={cn("w-full", className)}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        className="h-[200px] w-full"
        role="img"
        aria-label={ariaLabel}
      >
        {GRID_LINES.map((index) => {
          const y = PAD_TOP + (index / (GRID_LINES.length - 1)) * plotHeight;
          return (
            <line
              key={index}
              x1={0}
              x2={WIDTH}
              y1={y}
              y2={y}
              stroke="var(--color-line)"
              strokeWidth={1}
              strokeDasharray="2 6"
            />
          );
        })}

        {segments.map((segment, index) => {
          if (segment.length < 2) return null;
          const line = segment
            .map(
              (point, pointIndex) =>
                `${pointIndex === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`,
            )
            .join(" ");
          const first = segment[0];
          const last = segment[segment.length - 1];
          const baseline = HEIGHT - PAD_BOTTOM;
          const area = `${line} L${last.x.toFixed(1)} ${baseline.toFixed(1)} L${first.x.toFixed(1)} ${baseline.toFixed(1)} Z`;
          return (
            <g key={index}>
              <path d={area} fill={fill} fillOpacity={0.14} />
              <path
                d={line}
                fill="none"
                stroke={stroke}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          );
        })}

        {coords.map((point) => {
          const show =
            point.index === firstReading.index ||
            point.index === lastReading.index ||
            point.index % 3 === 0;
          if (!show) return null;
          return (
            <circle
              key={`${point.index}-${point.label}`}
              cx={point.x}
              cy={point.y}
              r={3.2}
              fill="var(--color-surface)"
              stroke={stroke}
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
            >
              <title>{`${point.title ?? point.label}: ${formatValue(point.value)}`}</title>
            </circle>
          );
        })}
      </svg>

      <div className="mt-2 flex items-center justify-between gap-3 text-[10px] text-mauve">
        <span className="truncate">
          {firstReading.label} · {formatValue(firstReading.value)}
        </span>
        <span className="truncate text-right">
          {lastReading.label} · {formatValue(lastReading.value)}
        </span>
      </div>
    </div>
  );
}
