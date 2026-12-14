import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

export function Card({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-card border border-line bg-surface shadow-[0_1px_0_rgba(46,36,48,.03),0_24px_60px_-40px_rgba(46,36,48,.28)]",
        className,
      )}
      {...props}
    />
  );
}
