"use client";

import { useState } from "react";

import { Icon } from "@/components/icons";

export function CopyField({
  label,
  value,
  masked = false,
}: {
  label: string;
  value: string;
  masked?: boolean;
}) {
  const [revealed, setRevealed] = useState(!masked);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div>
      <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-mauve">
        {label}
      </div>
      <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-2.5 py-2">
        <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-plum">
          {revealed ? value : "openbody_sk_••••••••••••••••"}
        </span>
        {masked ? (
          <button
            type="button"
            onClick={() => setRevealed((current) => !current)}
            className="grid size-8 place-items-center rounded-lg text-mauve hover:bg-surface-3 hover:text-plum"
            aria-label={revealed ? "Hide token" : "Reveal token"}
          >
            <Icon name="lock" className="size-3.5" />
          </button>
        ) : null}
        <button
          type="button"
          onClick={copy}
          className="grid size-8 place-items-center rounded-lg text-mauve hover:bg-surface-3 hover:text-plum"
          aria-label="Copy"
        >
          <Icon name={copied ? "check" : "copy"} className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
