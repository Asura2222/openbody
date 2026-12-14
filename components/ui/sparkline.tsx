import { cn } from "@/lib/cn";

type Point = { x: number; y: number };

export function Sparkline({
  values,
  stroke = "var(--color-rose)",
  fill,
  className,
}: {
  values: Array<number | null>;
  stroke?: string;
  fill?: string;
  className?: string;
}) {
  const clean = values
    .map((value, index) => ({ value, index }))
    .filter(
      (item): item is { value: number; index: number } =>
        typeof item.value === "number" && Number.isFinite(item.value),
    );
  if (clean.length < 2) return <div className={className} />;

  const min = Math.min(...clean.map((item) => item.value));
  const max = Math.max(...clean.map((item) => item.value));
  const span = max - min || 1;
  const width = 120;
  const height = 26;
  const denominator = Math.max(values.length - 1, 1);

  const points: Point[] = clean.map((item) => ({
    x: (item.index / denominator) * width,
    y: height - 3 - ((item.value - min) / span) * (height - 6),
  }));

  // Break the line where the source has a gap. Connecting across missing days
  // would invent a trend that is not in the data.
  const segments: Point[][] = [];
  let current: Point[] = [];
  for (let index = 0; index < clean.length; index += 1) {
    const item = clean[index];
    const previous = clean[index - 1];
    if (previous && item.index !== previous.index + 1) {
      if (current.length > 0) segments.push(current);
      current = [];
    }
    current.push(points[index]);
  }
  if (current.length > 0) segments.push(current);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={cn("h-6 w-full", className)}
      aria-hidden="true"
    >
      {segments.map((segment, index) => {
        const line = segment
          .map(
            (point, pointIndex) =>
              `${pointIndex === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`,
          )
          .join(" ");
        const first = segment[0];
        const last = segment[segment.length - 1];
        return (
          <g key={index}>
            {fill && segment.length > 1 ? (
              <path
                d={`${line} L${last.x.toFixed(1)} ${height} L${first.x.toFixed(1)} ${height} Z`}
                fill={fill}
              />
            ) : null}
            {segment.length > 1 ? (
              <path
                d={line}
                fill="none"
                stroke={stroke}
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <circle cx={first.x} cy={first.y} r={1.6} fill={stroke} />
            )}
          </g>
        );
      })}
    </svg>
  );
}
