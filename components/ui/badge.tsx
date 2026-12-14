import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "rose" | "lavender" | "sage" | "dark";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-surface-2 text-mauve",
  rose: "bg-rose-soft text-rose-ink",
  lavender: "bg-lavender-soft text-lavender",
  sage: "bg-sage-soft text-sage",
  dark: "bg-plum text-on-plum",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.02em] whitespace-nowrap",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
