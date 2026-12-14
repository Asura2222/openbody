import { cn } from "@/lib/cn";

export function Sparkline({
  values,
  stroke = "var(--color-rose)",
  fill,
  className,
}: {
  values: number[];
  stroke?: string;
  fill?: string;
  className?: string;
}) {
  const clean = values.filter((value) => Number.isFinite(value));
  if (clean.length < 2) return <div className={className} />;

  const min = Math.min(...clean);
  const max = Math.max(...clean);
  const span = max - min || 1;
  const width = 120;
  const height = 26;
  const points = clean.map((value, index) => {
    const x = (index / (clean.length - 1)) * width;
    const y = height - 3 - ((value - min) / span) * (height - 6);
    return [x, y] as const;
  });
  const line = points
    .map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${width} ${height} L0 ${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={cn("h-6 w-full", className)}
      aria-hidden="true"
    >
      {fill ? <path d={area} fill={fill} /> : null}
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
