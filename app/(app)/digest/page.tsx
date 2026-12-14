import Link from "next/link";

import { AskChips } from "@/components/ask-chips";
import { EmptyState } from "@/components/affect/empty-state";
import { Icon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { buildDigest } from "@/lib/digest";
import { getCurrentUserId } from "@/lib/current-user";
import { emptySnapshot, readSnapshotForUser } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function DigestPage() {
  const userId = await getCurrentUserId();
  const snapshot = userId ? await readSnapshotForUser(userId) : emptySnapshot();
  const digest = buildDigest(snapshot);

  if (!digest) {
    return (
      <div className="p-4 sm:p-6">
        <EmptyState
          title="No digest yet"
          text="Send a first sync from the OpenBody Helper. The digest is built from your daily summaries, sleep, and workouts."
          icon={<Icon name="feed" className="size-5" />}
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

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <Link
        href="/app"
        className="inline-flex items-center gap-1 text-[11px] font-medium text-mauve transition hover:text-plum"
      >
        <Icon name="chev" className="size-3.5 rotate-180" />
        Back to Today
      </Link>

      <article className="mx-auto mt-4 max-w-[780px]">
        <header className="border-b border-line pb-6">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[9px] uppercase tracking-[0.16em] text-mauve">
            <span className="text-rose-ink">OpenBody Daily</span>
            <span>{digest.dayLabel}</span>
            <span>{digest.readMinutes} min read</span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <Badge tone="rose">Preview · rule-based</Badge>
            {digest.isStale ? (
              <Badge>
                From your latest synced day · {digest.staleDays}d ago
              </Badge>
            ) : null}
          </div>

          <h1 className="mt-4 max-w-[18ch] font-display text-[clamp(34px,6vw,58px)] leading-[0.98] tracking-[-0.045em]">
            {digest.headline}
          </h1>
          <p className="mt-4 max-w-[62ch] text-[13.5px] leading-relaxed text-mauve">
            {digest.dek}
          </p>
        </header>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {digest.stats.map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className="group min-w-0 rounded-2xl border border-line bg-surface p-3 transition hover:border-rose/40"
            >
              <div className="truncate font-mono text-[8.5px] uppercase tracking-[0.1em] text-mauve">
                {stat.label}
              </div>
              <div className="mt-1.5 flex items-baseline gap-0.5">
                <span className="text-[21px] font-semibold leading-none tracking-[-0.04em] tabular">
                  {stat.value}
                </span>
                {stat.unit ? (
                  <span className="text-[9px] font-medium text-mauve">
                    {stat.unit}
                  </span>
                ) : null}
              </div>
              <div className="mt-1.5 text-[9px] leading-snug text-faint">
                {stat.note}
              </div>
            </Link>
          ))}
        </div>

        <section className="mt-9">
          <div className="flex items-baseline gap-3 border-b border-line pb-2">
            <span className="font-mono text-[9px] text-rose-ink">01</span>
            <h2 className="font-display text-[26px] tracking-[-0.03em]">
              The short version
            </h2>
          </div>
          <ul className="mt-3 space-y-2.5">
            {digest.summary.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-[13px] leading-relaxed text-mauve"
              >
                <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-rose" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-9">
          <div className="flex items-baseline gap-3 border-b border-line pb-2">
            <span className="font-mono text-[9px] text-rose-ink">02</span>
            <h2 className="font-display text-[26px] tracking-[-0.03em]">
              What to do today
            </h2>
          </div>
          <ol className="mt-4 space-y-5">
            {digest.actions.map((action, index) => (
              <li
                key={action.title}
                className="grid gap-1.5 sm:grid-cols-[34px_1fr] sm:gap-3"
              >
                <span className="font-display text-[24px] leading-none text-rose-ink/70 tabular">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-[14px] font-semibold tracking-[-0.01em]">
                    {action.title}
                  </h3>
                  <p className="mt-1 max-w-[60ch] text-[12px] leading-relaxed text-mauve">
                    {action.why}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-9">
          <div className="flex items-baseline gap-3 border-b border-line pb-2">
            <span className="font-mono text-[9px] text-rose-ink">03</span>
            <h2 className="font-display text-[26px] tracking-[-0.03em]">
              What to eat
            </h2>
          </div>
          <div className="mt-4 rounded-2xl border border-line bg-surface-2/50 p-4">
            <ul className="space-y-2.5">
              {digest.food.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-mauve"
                >
                  <Icon
                    name="check"
                    className="mt-0.5 size-3.5 shrink-0 text-sage"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-line pt-3 text-[9.5px] leading-relaxed text-faint">
              General ideas, not personalised nutrition advice. Skip anything
              that does not fit your allergies, culture, preferences, or a
              clinician&apos;s plan.
            </p>
          </div>
        </section>

        <section className="mt-9">
          <div className="flex items-baseline gap-3 border-b border-line pb-2">
            <span className="font-mono text-[9px] text-rose-ink">04</span>
            <h2 className="font-display text-[26px] tracking-[-0.03em]">
              Precautions
            </h2>
          </div>
          <div className="mt-4 rounded-2xl border border-rose/25 bg-rose-soft/45 p-4">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-rose-ink">
              <Icon name="shield" className="size-3.5" />
              Read this before acting on the digest
            </div>
            <ul className="mt-2.5 space-y-2">
              {digest.precautions.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[11.5px] leading-relaxed text-mauve"
                >
                  <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-rose-ink/60" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <details className="group mt-9 border-t border-line pt-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.13em] text-rose-ink">
                05 · The evidence
              </div>
              <h2 className="mt-1 font-display text-[26px] tracking-[-0.03em]">
                All the numbers behind this
              </h2>
            </div>
            <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line bg-surface text-mauve transition group-open:rotate-90">
              <Icon name="chev" className="size-3.5" />
            </span>
          </summary>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {digest.metricGroups.map((group) => (
              <div key={group.title} className="min-w-0">
                <div className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-mauve">
                  {group.title}
                </div>
                <div className="mt-1.5 divide-y divide-line border-y border-line">
                  {group.items.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      className="flex items-baseline justify-between gap-2 py-2 text-[11px] transition hover:text-rose-ink"
                    >
                      <span className="text-mauve">{item.label}</span>
                      <span className="text-right font-semibold text-plum tabular">
                        {item.value}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </details>

        <section className="mt-9 rounded-3xl border border-line bg-surface p-5 sm:p-6">
          <div className="font-mono text-[9px] uppercase tracking-[0.13em] text-mauve">
            Take it with you
          </div>
          <h2 className="mt-1.5 font-display text-[26px] tracking-[-0.03em]">
            Ask your AI about this digest.
          </h2>
          <p className="mt-2 max-w-[54ch] text-[12px] leading-relaxed text-mauve">
            The same numbers are available over the read-only MCP link. Ask for
            one adjustment, or push back on the digest — the point is a better
            day, not obedience to a score.
          </p>
          <div className="mt-3">
            <AskChips
              items={[{ label: "Explain this digest", prompt: digest.prompt }]}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/connect"
              className={buttonClass({ variant: "primary", size: "sm" })}
            >
              Connect AI
              <Icon name="right" className="size-3.5" />
            </Link>
            <Link
              href="/connect#prompts"
              className={buttonClass({ variant: "ghost", size: "sm" })}
            >
              More prompts
            </Link>
          </div>
        </section>

        <p className="mt-5 text-[9.5px] leading-relaxed text-faint">
          Built from {snapshot.daily.length} daily summaries and{" "}
          {snapshot.sleep.length} sleep sessions. This preview is rule-based —
          no language model wrote it. It is wellness information, not a medical
          record or medical advice.
        </p>
      </article>
    </div>
  );
}
