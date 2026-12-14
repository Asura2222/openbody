import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";

import { EmptyState } from "@/components/affect/empty-state";
import { AdvancedMetrics } from "@/components/advanced-metrics";
import { AskChips } from "@/components/ask-chips";
import { DailyQuoteCard } from "@/components/daily-quote";
import { Icon } from "@/components/icons";
import { TrendChart } from "@/components/trend-chart";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Ring } from "@/components/ui/ring";
import { Vitals } from "@/components/vitals";
import { getCurrentUserId } from "@/lib/current-user";
import {
  daysSince,
  formatDay,
  formatMinutes,
  latestReading,
  recentDays,
  recoveryNote,
  recoverySentence,
  todayInTimezone,
} from "@/lib/format";
import { emptySnapshot, readSnapshotForUser } from "@/lib/store";
import { relativeTime } from "@/lib/time";
import type { DailyMetric } from "@/lib/types";

export const dynamic = "force-dynamic";

const METRIC_KEYS = [
  "recovery",
  "sleepTotalMin",
  "sleepNeedMin",
  "sleepEfficiency",
  "hrv",
  "rhr",
  "respRate",
  "spo2",
  "skinTemp",
  "strain",
  "steps",
  "activeKcal",
] as const;

function hasAnyReading(row: DailyMetric): boolean {
  return (
    METRIC_KEYS.some(
      (key) => typeof row[key] === "number" && Number.isFinite(row[key]),
    ) ||
    row.stress !== null ||
    row.resilience !== null
  );
}

function formatCurrentDate(timezone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
}

function headlineFor(row: DailyMetric, score: number | null): string {
  const facts: string[] = [];
  if (typeof row.sleepTotalMin === "number") {
    facts.push(`slept ${formatMinutes(row.sleepTotalMin)}`);
  }
  if (typeof row.rhr === "number") {
    facts.push(`resting HR ${Math.round(row.rhr)} bpm`);
  }
  if (typeof row.hrv === "number") {
    facts.push(`HRV ${Math.round(row.hrv)} ms`);
  }
  if (facts.length === 0) return recoveryNote(score);
  return `You ${facts.join(", ")}.`;
}

export default async function TodayPage() {
  const userId = await getCurrentUserId();
  const snapshot = userId ? await readSnapshotForUser(userId) : emptySnapshot();
  const user = await currentUser().catch(() => null);
  const firstName = user?.firstName ?? null;

  const latest =
    [...snapshot.daily].reverse().find(hasAnyReading) ?? snapshot.daily.at(-1);
  const latestSleep = snapshot.sleep.at(-1);

  if (!latest || !hasAnyReading(latest)) {
    return (
      <div className="p-4 sm:p-6">
        <EmptyState
          title="No data yet"
          text="Install the OpenBody Helper and send a first sync. The first sync usually takes under a minute."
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

  const today = todayInTimezone(snapshot.timezone);
  const isToday = latest.day === today;
  const dataAge = daysSince(latest.day);
  const isStale = dataAge > 2;
  const recentDaily = recentDays(snapshot.daily, 14);
  const syncLabel = snapshot.freshness.lastSyncAt
    ? `Synced ${relativeTime(snapshot.freshness.lastSyncAt)}`
    : "Not synced yet";
  const recovery = latestReading(snapshot.daily, "recovery");
  const recoveryRow = recovery?.row ?? latest;
  const score = recovery?.value ?? null;
  const scoreDay = recovery ? formatDay(recovery.row.day) : formatDay(latest.day);

  const sleepReadings = recentDaily.filter(
    (row) => typeof row.sleepTotalMin === "number",
  ).length;
  const rhrReadings = recentDaily.filter(
    (row) => typeof row.rhr === "number",
  ).length;
  const showTrend = sleepReadings >= 2 || rhrReadings >= 2;
  const trendTitle =
    sleepReadings >= 2 && rhrReadings >= 2
      ? "Sleep and resting heart rate"
      : sleepReadings >= 2
        ? "Sleep"
        : "Resting heart rate";
  const trendHref =
    sleepReadings >= 2 ? "/metrics/sleep" : "/metrics/heart-rate";

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(28px,3.4vw,36px)] leading-none tracking-[-0.03em]">
            {isToday
              ? firstName
                ? `Today, ${firstName}`
                : "Today"
              : "Your latest day"}
          </h1>
          <p className="mt-1.5 text-[11px] text-mauve">
            {isToday
              ? formatCurrentDate(snapshot.timezone)
              : `Data through ${formatDay(latest.day, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-[10.5px] text-mauve"
            title={`Latest helper sync: ${snapshot.freshness.lastSyncAt ?? "never"}`}
          >
            <span
              className={`size-1.5 rounded-full ${isStale ? "bg-faint" : "bg-sage shadow-[0_0_0_3px_rgba(127,160,138,.16)]"}`}
            />
            {syncLabel}
          </span>
          <Link
            href="/digest"
            className={buttonClass({ variant: "primary", size: "sm" })}
          >
            <Icon name="feed" className="size-3.5" />
            Daily digest
          </Link>
          <Link
            href="/connect"
            className={buttonClass({ variant: "soft", size: "sm" })}
          >
            Connect AI
          </Link>
        </div>
      </div>

      <DailyQuoteCard timezone={snapshot.timezone} />

      {isStale ? (
        <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-line bg-surface-2/70 px-3.5 py-2.5 text-[10.5px] leading-relaxed text-mauve">
          <Icon name="clock" className="mt-0.5 size-3.5 shrink-0 text-faint" />
          <p>
            Showing the latest reading available:{" "}
            <strong className="font-semibold text-plum">
              {formatDay(latest.day, {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </strong>
            , {dataAge} {dataAge === 1 ? "day" : "days"} ago. New strap data will
            replace it after the next sync.{" "}
            <Link
              href="/onboarding"
              className="font-semibold text-rose-ink underline decoration-rose/40 underline-offset-2"
            >
              Check the Helper
            </Link>
            .
          </p>
        </div>
      ) : null}

      {score !== null ? (
        <Link
          href="/metrics/readiness"
          className="mt-4 block"
          aria-label="Open readiness details"
        >
          <Card className="grid gap-5 border-line bg-[linear-gradient(140deg,var(--color-surface)_55%,var(--color-rose-soft))] p-5 transition hover:border-rose/40 sm:p-6 lg:grid-cols-[1.3fr_.7fr] lg:items-center">
            <div>
              <div className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-mauve">
                {isToday ? "Today’s readiness" : `Readiness · ${scoreDay}`}
              </div>
              <div className="mt-2 flex items-end gap-1.5">
                <span className="font-display text-[74px] leading-[0.85] tracking-[-0.05em] tabular">
                  {Math.round(score)}
                </span>
                <span className="pb-2 text-lg font-medium text-mauve">/100</span>
              </div>
              <div className="mt-2 text-[13px] font-semibold tracking-[-0.01em]">
                {recoverySentence(score)}
              </div>
              <p className="mt-2 max-w-[48ch] text-[12.5px] leading-relaxed text-mauve">
                {headlineFor(recoveryRow, score)} {recoveryNote(score)}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-medium text-rose-ink">
                View readiness details <Icon name="right" className="size-3" />
              </span>
            </div>
            <Ring
              value={score}
              label={`${Math.round(score)}`}
              sublabel="readiness"
              className="hidden lg:grid"
            />
          </Card>
        </Link>
      ) : (
        <div className="mt-4 rounded-2xl border border-line bg-surface-2/60 px-4 py-3 text-[11px] leading-relaxed text-mauve">
          No readiness score is available for this day. Sleep and heart-rate
          readings are shown below when your strap has them.
        </div>
      )}

      <div className="mt-2.5">
        <Vitals daily={recentDaily} />
      </div>

      {showTrend ? (
        <Link
          href={trendHref}
          className="mt-2.5 block"
          aria-label={`Open ${trendTitle.toLowerCase()} details`}
        >
          <Card className="p-5 transition hover:border-rose/40">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-mauve">
                  Recent trend
                </div>
                <div className="mt-1 text-[12px] font-semibold">
                  {trendTitle}
                </div>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-mauve">
                <span>{Math.max(sleepReadings, rhrReadings)} readings</span>
                <Icon name="right" className="size-3 text-faint" />
              </div>
            </div>
            <TrendChart data={recentDaily} className="mt-3" />
          </Card>
        </Link>
      ) : null}

      <AdvancedMetrics daily={recentDaily} sleep={latestSleep} />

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
                "Should I train hard today based on my sleep, resting heart rate, HRV, and recent strain?",
            },
            {
              label: "Weekly review",
              prompt:
                "Review my last 7 days of sleep, heart rate, HRV, strain, and stress. One win, one risk, one thing to try next week.",
            },
          ]}
        />
      </div>
    </div>
  );
}
