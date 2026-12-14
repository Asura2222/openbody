"use client";

import { useState } from "react";

import { Icon } from "@/components/icons";

export function AskChips({
  items,
}: {
  items: Array<{ label: string; prompt: string }>;
}) {
  const [copied, setCopied] = useState<number | null>(null);

  async function copy(prompt: string, index: number) {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(index);
      window.setTimeout(() => setCopied(null), 1400);
    } catch {
      setCopied(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-line bg-[linear-gradient(180deg,var(--color-surface),var(--color-cream))] p-3">
      <span className="mr-1 text-[10px] font-semibold tracking-[0.02em] text-mauve">
        ASK YOUR AI
      </span>
      {items.map((item, index) => (
        <button
          key={item.label}
          type="button"
          onClick={() => copy(item.prompt, index)}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] text-plum transition hover:border-rose hover:text-rose-ink"
          title={item.prompt}
        >
          {item.label}
          <Icon name={copied === index ? "check" : "copy"} className="size-3 text-faint" />
        </button>
      ))}
    </div>
  );
}
