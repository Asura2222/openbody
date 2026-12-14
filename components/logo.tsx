import Link from "next/link";

import { cn } from "@/lib/cn";

export function Logo({
  className,
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2.5", className)}
      aria-label="OpenBody home"
    >
      <span className="relative grid size-8 place-items-center rounded-[10px] bg-plum text-on-plum">
        <span className="absolute size-4 rounded-full border border-on-plum/30" />
        <span className="size-1.5 rounded-full bg-on-plum" />
      </span>
      <span className="text-[20px] font-bold tracking-[-0.045em] text-plum">
        OpenBody<span className="text-rose">.</span>
      </span>
    </Link>
  );
}
