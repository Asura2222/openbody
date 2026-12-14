import Link from "next/link";

import { cn } from "@/lib/cn";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2.5", className)}
      aria-label="Boop home"
    >
      <span className="relative grid size-8 place-items-center rounded-[10px] bg-plum">
        <span className="absolute size-4 rounded-full border border-white/30" />
        <span className="size-1.5 rounded-full bg-white" />
      </span>
      <span className="text-[21px] font-bold tracking-[-0.055em] text-plum">
        boop<span className="text-rose">.</span>
      </span>
    </Link>
  );
}
