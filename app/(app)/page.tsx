import Link from "next/link";

import { EmptyState } from "@/components/affect/empty-state";
import { AdvancedMetrics } from "@/components/advanced-metrics";
import { AskChips } from "@/components/ask-chips";
import { Icon } from "@/components/icons";
import { TrendChart } from "@/components/trend-chart";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Ring } from "@/components/ui/ring";
import { Vitals } from "@/components/vitals";
import { readSnapshot } from "@/lib/store";
import { relativeTime } from "@/lib/time";

export const dynamic = "force-dynamic";

function formatMinutes(minutes: number | null): string {
  if (!minutes) return "—";
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return `${hours}h ${String(mins).padStart(2, "0")}m`;
}

function formatDate(timezone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
}

function average(values: Array<number | null>): number | null {
  const clean = values.filter(
    (value): value is number => typeof value === "number",
  );
  if (clean.length === 0) return null;
  return clean.reduce((sum, value) => sum + value, 0) / clean.length;
}

function metricValue(
  value: number | null,
  unit: "score" | "ms" | "bpm" | "breaths" | "percent" | "celsius" | "minutes" | "strain" | "steps" | "kcal",
): string {
  if (value === null || Number.isNaN(value)) return "—";
  switch (unit) {
    case "score":
      return `${Math.round(value)}/100`;
    case "ms":
    case "bpm":
    case "breaths":
    case "percent":
      return `${Math.round(value)}`;
    case "celsius":
      return value.toFixed(1);
    case "minutes":
      return formatMinutes(value);
    case "strain":
      return value.toFixed(1);
    case "steps":
    case "kcal":
      return Math.round(value).toLocaleString();
  }
}

function metricUnit(unit: Parameters<typeof metricValue>[1]): string {
  switch (unit) {
    case "score":
      return "/100";
    case "ms":
      return "ms";
    case "bpm":
      return "bpm";
    case "breaths":
      return "br/min";
    case "percent":
      return "%";
    case "celsius":
      return "°C";
    case "minutes":
      return "";
    case "strain":
      return "";
    case "steps":
      return "steps";
    case "kcal":
      return "kcal";
  }
}

export default async function TodayPage() {
  const snapshot = await readSnapshot();
  const latest = snapshot.daily.at(-1);
  const latestSleep = snapshot.sleep.at(-1);

  if (!latest) {
    return (
      <div className="p-4 sm:p-6">
        <EmptyState
          title="No data yet"
          text="Install the Boop Helper to pair your strap. The first sync usually takes under a minute."
          icon={<Icon name="spark" className="size-5" />}
          action={
            <Link
              href="/onboarding"
              className={buttonClass({ variant: "primary", size: "sm" })}
            >
              Open onboarding
            </Link>
          }
        />
      </div>
    );
  }

  const stress = latest.stress ?? "moderate";
  const syncLabel = snapshot.freshness.lastSyncAt
    ? `Synced ${relativeTime(snapshot.freshness.lastSyncAt)}`
    : "Not synced yet";
  const sentence = `You slept ${formatMinutes(latest.sleepTotalMin)}, your resting heart rate is ${latest.rhr ?? "—"} bpm, and stress is ${stress}. Nothing suggests you need to back off.`;

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(28px,3.4vw,36px)] leading-none tracking-[-0.03em]">
            Today, James
          </h1>
          <p className="mt-1.5 text-[11px] text-mauve">
            {formatDate(snapshot.timezone)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-[10.5px] text-mauve">
            <span className="size-1.5 rounded-full bg-sage shadow-[0_0_0_3px_rgba(127,160,138,.16)]" />
            {syncLabel}
          </span>
          <Link
            href="/connect"
            className={buttonClass({ variant: "soft", size: "sm" })}
          >
            Connect AI
          </Link>
        </div>
      </div>

      <Link href="/metrics/readiness" className="mt-4 block" aria-label="Open readiness details">
        <Card className="grid gap-5 border-line bg-[linear-gradient(140deg,#fffdf9_55%,#f9edea)] p-5 transition hover:border-rose/40 sm:p-6 lg:grid-cols-[1.3fr_.7fr] lg:items-center">
          <div>
            <div className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-mauve">
              Today’s readiness
            </div>
            <div className="mt-2 flex items-end gap-1.5">
              <span className="font-display text-[74px] leading-[0.85] tracking-[-0.05em] tabular">
                {latest.recovery ?? "—"}
              </span>
              <span className="pb-2 text-lg font-medium text-mauve">/100</span>
            </div>
            <div className="mt-2 text-[13px] font-semibold tracking-[-0.01em]">
              You’re ready for a normal day.
            </div>
            <p className="mt-2 max-w-[44ch] text-[12.5px] leading-relaxed text-mauve">
              {sentence}
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-medium text-rose-ink">
              View readiness details <Icon name="right" className="size-3" />
            </span>
          </div>
          <Ring
            value={latest.recovery ?? 0}
            label={`${latest.recovery ?? 0}`}
            sublabel="readiness"
            className="hidden lg:grid"
          />
        </Card>
      </Link>

      <div className="mt-2.5">
        <Vitals daily={snapshot.daily} />
      </div>

      <Link href="/metrics/sleep" className="mt-2.5 block" aria-label="Open sleep details">
        <Card className="p-5 transition hover:border-rose/40">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-mauve">
                Last 14 days
              </div>
              <div className="mt-1 text-[12px] font-semibold">
                Sleep and resting heart rate
              </div>
            </div>
            <div className="flex items-center gap-3 text-[10px] text-mauve">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-[2px] bg-rose" /> Sleep
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-[2px] bg-lavender" /> Resting HR
              </span>
              <Icon name="right" className="size-3 text-faint" />
            </div>
          </div>
          <TrendChart data={snapshot.daily} className="mt-3" />
        </Card>
      </Link>

      <AdvancedMetrics daily={snapshot.daily} sleep={latestSleep} />

      <div className="mt-2.5">
        <AskChips
          items={[
            {
              label: "How did I sleep?",
              prompt:
                "How did I sleep last night, and what should I do differently tonight?",
            },
            {
              label: "Should I train hard?",
              prompt:
                "Should I train hard today based on my sleep, resting heart rate, stress, and resilience?",
            },
            {
              label: "Weekly review",
              prompt:
                "Review my last 7 days of sleep, heart rate, stress, and resilience. One win, one risk, one thing to try next week.",
            },
          ]}
        />
      </div>
    </div>
  );
}
