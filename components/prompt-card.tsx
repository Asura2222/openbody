"use client";

import { useState } from "react";

import { Icon } from "@/components/icons";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const toneForCategory: Record<string, BadgeTone> = {
  Morning: "sage",
  Training: "rose",
  Sleep: "lavender",
  Weekly: "rose",
  Stress: "rose",
  "Make your own": "neutral",
};

export function PromptCard({
  category,
  title,
  minutes,
  prompt,
  client = "ChatGPT",
}: {
  category: string;
  title: string;
  minutes: string;
  prompt: string;
  client?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  async function openClient() {
    await copy();
    const url =
      client === "Claude"
        ? `https://claude.ai/new?q=${encodeURIComponent(prompt)}`
        : `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <Card
      className="flex min-h-[230px] cursor-pointer flex-col gap-2.5 p-4 transition hover:border-rose/40"
      onClick={copy}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          void copy();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Copy prompt: ${title}`}
    >
      <div className="flex items-center justify-between gap-2">
        <Badge tone={toneForCategory[category] ?? "neutral"}>{category}</Badge>
        <span className="text-[10px] text-faint">
          {copied ? "Copied" : minutes}
        </span>
      </div>
      <h3 className="text-[15px] font-semibold tracking-[-0.02em]">{title}</h3>
      <p className="flex-1 rounded-xl bg-surface-2 p-2.5 font-mono text-[10.5px] leading-relaxed text-mauve">
        {prompt}
      </p>
      <div className="flex gap-1.5">
        <Button
          variant="ghost"
          size="sm"
          onClick={(event) => {
            event.stopPropagation();
            void copy();
          }}
        >
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button
          variant="soft"
          size="sm"
          onClick={(event) => {
            event.stopPropagation();
            void openClient();
          }}
        >
          Open in {client}
          <Icon name="external" className="size-3" />
        </Button>
      </div>
    </Card>
  );
}
