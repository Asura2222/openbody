import { cn } from "@/lib/cn";

export function Ring({
  value,
  label,
  sublabel,
  className,
}: {
  value: number;
  label?: string;
  sublabel?: string;
  className?: string;
}) {
  const size = 190;
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className={cn("relative grid place-items-center", className)}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="size-[190px] -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-surface-3)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-rose)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute flex flex-col items-center gap-1">
        <span className="text-[34px] font-semibold leading-none tracking-[-0.05em] tabular">
          {label ?? clamped}
        </span>
        {sublabel ? (
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-mauve">
            {sublabel}
          </span>
        ) : null}
      </div>
    </div>
  );
}
