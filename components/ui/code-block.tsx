"use client";

import { useState } from "react";

import { Icon } from "@/components/icons";
import { cn } from "@/lib/cn";

export function CodeBlock({
  code,
  label,
  className,
}: {
  code: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className={cn(
        "relative overflow-auto rounded-xl bg-[#241b2b] p-3.5 font-mono text-[10.5px] leading-relaxed text-[#f6efe9]",
        className,
      )}
    >
      {label ? (
        <div className="mb-1 text-[9px] uppercase tracking-[0.12em] text-[#a99ba6]">
          {label}
        </div>
      ) : null}
      <button
        type="button"
        onClick={copy}
        className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2 py-1 text-[9px] font-medium text-white/90 hover:bg-white/15"
      >
        <Icon name={copied ? "check" : "copy"} className="size-3" />
        {copied ? "Copied" : "Copy"}
      </button>
      <pre className="whitespace-pre-wrap pr-12">{code}</pre>
    </div>
  );
}
