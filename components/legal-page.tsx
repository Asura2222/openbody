import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/logo";

export function LegalPage({
  title,
  updated,
  summary,
  children,
}: {
  title: string;
  updated: string;
  summary: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-cream">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <Link
            href="/"
            className="rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] font-semibold text-mauve transition hover:text-plum"
          >
            Back to OpenBody
          </Link>
        </div>

        <main>
          <div className="mt-10 rounded-3xl border border-line bg-surface p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-rose-soft px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-rose-ink">
              Private beta
            </span>
            <span className="text-[10.5px] text-faint">Updated {updated}</span>
          </div>
          <h1 className="mt-3 font-display text-[clamp(32px,5vw,48px)] leading-none tracking-[-0.035em]">
            {title}
          </h1>
          <div className="mt-4 rounded-2xl border border-line bg-surface-2/70 p-4 text-[12.5px] leading-relaxed text-mauve">
            {summary}
          </div>

          <div className="mt-7 space-y-7 text-[12.5px] leading-relaxed text-mauve [&_h2]:text-[15px] [&_h2]:font-semibold [&_h2]:tracking-[-0.01em] [&_h2]:text-plum [&_li]:mt-1.5 [&_p]:mt-2 [&_strong]:font-semibold [&_strong]:text-plum [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
            {children}
          </div>

          <div className="mt-8 flex flex-wrap gap-2 border-t border-line pt-5 text-[11px]">
            <Link
              href="/about"
              className="rounded-full border border-line px-3 py-1.5 font-semibold text-mauve transition hover:text-plum"
            >
              About the maker
            </Link>
            <Link
              href="/legal/terms"
              className="rounded-full border border-line px-3 py-1.5 font-semibold text-mauve transition hover:text-plum"
            >
              Terms
            </Link>
            <Link
              href="/legal/privacy"
              className="rounded-full border border-line px-3 py-1.5 font-semibold text-mauve transition hover:text-plum"
            >
              Privacy
            </Link>
          </div>
        </div>

        <p className="mt-5 px-2 text-[10px] leading-relaxed text-faint">
          This is a plain-English private beta policy, not legal advice. Have a
          qualified lawyer review it before a public launch.
        </p>
        </main>
      </div>
    </div>
  );
}
