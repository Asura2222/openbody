import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-5">
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.13em] text-mauve">
          {eyebrow}
        </div>
        <h1 className="mt-2 max-w-[22ch] font-display text-[clamp(30px,4vw,52px)] leading-[1.02] tracking-[-0.03em]">
          {title}
        </h1>
        {description ? (
          <p className="mt-3 max-w-[52ch] text-[13px] leading-relaxed text-mauve">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
