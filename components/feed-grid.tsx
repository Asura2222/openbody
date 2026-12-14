"use client";

import Link from "next/link";
import { useState } from "react";

import { PromptCard } from "@/components/prompt-card";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const filters = ["All", "Morning", "Training", "Sleep", "Stress", "Weekly"];

const prompts = [
  {
    category: "Morning",
    title: "Morning check-in",
    minutes: "2 min",
    client: "ChatGPT",
    prompt:
      "Look at my sleep, resting heart rate, stress, and resilience. Tell me if today should be an easy, normal, or hard training day. Keep it to three sentences.",
  },
  {
    category: "Training",
    title: "Should I train hard?",
    minutes: "3 min",
    client: "ChatGPT",
    prompt:
      "Compare my readiness and sleep debt to the last 14 days. If I should back off, say why in plain language. If I’m fine, give me one session idea.",
  },
  {
    category: "Sleep",
    title: "Why is my sleep off?",
    minutes: "2 min",
    client: "Claude",
    prompt:
      "My sleep was shorter than usual last night. What changed in my resting heart rate, stress, and bedtime over the last week? Give me one thing to try tonight.",
  },
  {
    category: "Weekly",
    title: "Weekly review",
    minutes: "5 min",
    client: "ChatGPT",
    prompt:
      "Every Sunday at 7pm, review my sleep, heart rate, stress, and resilience for the week. One win, one risk, one thing to try next week. Keep it under 200 words.",
  },
  {
    category: "Stress",
    title: "Stress check",
    minutes: "2 min",
    client: "Claude",
    prompt:
      "My stress looks high today. Is it a one-day spike or a trend? Show the last 14 days and what else moved — sleep, resting heart rate, or training load.",
  },
];

export function FeedGrid() {
  const [filter, setFilter] = useState("All");
  const [custom, setCustom] = useState("");
  const [copied, setCopied] = useState(false);

  const visible =
    filter === "All"
      ? prompts
      : prompts.filter((prompt) => prompt.category === filter);

  async function copyCustom() {
    const value = custom.trim();
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={
              item === filter
                ? "rounded-full bg-plum px-3 py-1.5 text-[11.5px] font-medium text-white"
                : "rounded-full border border-line bg-surface px-3 py-1.5 text-[11.5px] font-medium text-mauve hover:border-line-strong hover:text-plum"
            }
          >
            {item}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((prompt) => (
          <PromptCard key={prompt.title} {...prompt} />
        ))}

        <Card className="flex min-h-[230px] flex-col gap-2.5 border-dashed bg-[linear-gradient(180deg,#fffdf9,#fbf8f1)] p-4 shadow-none">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[10.5px] font-semibold text-mauve">
              Make your own
            </span>
            <span className="grid size-7 place-items-center rounded-lg bg-surface-2 text-mauve">
              <span className="text-sm">✦</span>
            </span>
          </div>
          <h3 className="text-[15px] font-semibold tracking-[-0.02em]">
            What do you want to ask?
          </h3>
          <textarea
            value={custom}
            onChange={(event) => setCustom(event.target.value)}
            placeholder="Write it the way you’d say it. Boop gives the model the right tools."
            className="min-h-[92px] w-full flex-1 resize-none rounded-xl border border-line bg-surface p-2.5 text-[11.5px] leading-relaxed text-plum placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose/30"
          />
          <div className="flex flex-wrap gap-1.5">
            <Button
              variant="primary"
              size="sm"
              onClick={() => void copyCustom()}
              disabled={custom.trim().length === 0}
            >
              {copied ? "Copied" : "Copy prompt"}
            </Button>
            <Link
              href="/connect"
              className={buttonClass({ variant: "ghost", size: "sm" })}
            >
              Connect AI
            </Link>
          </div>
        </Card>
      </div>
    </>
  );
}
