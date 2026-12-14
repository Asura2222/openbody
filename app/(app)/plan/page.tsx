import { Icon } from "@/components/icons";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { readSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function PlanPage() {
  const snapshot = await readSnapshot();
  const lastSync = snapshot.freshness.lastSyncAt
    ? new Date(snapshot.freshness.lastSyncAt).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "Never";

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <SectionHeading
        eyebrow="Plan"
        title="Private beta. No card required."
        description="Boop is free while we build. When Pro ships, founding members keep it free."
      />

      <div className="grid gap-3 lg:grid-cols-2">
        <Card className="flex min-h-[420px] flex-col gap-3 border-rose/30 bg-[linear-gradient(180deg,#fffdf9,#fdf6f2)] p-5">
          <div className="flex items-center justify-between">
            <Badge tone="sage">Current</Badge>
            <Badge tone="dark">Beta</Badge>
          </div>
          <div className="font-display text-[26px] tracking-[-0.03em]">
            Boop Beta
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-[38px] font-semibold leading-none tracking-[-0.05em]">
              $0
            </span>
            <span className="text-xs font-medium text-mauve">
              forever, for now
            </span>
          </div>
          <p className="text-[11.5px] leading-relaxed text-mauve">
            Everything you need to connect a wearable and ask your AI.
          </p>
          <ul className="mt-1 flex flex-col gap-2 text-[12px] text-mauve">
            {[
              "1 wearable source",
              "15-minute sync",
              "5 MCP tools",
              "1 AI client",
              "90-day history",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-rose" />
                {item}
              </li>
            ))}
          </ul>
          <Button variant="ghost" size="sm" className="mt-auto" disabled>
            Current plan
          </Button>
        </Card>

        <Card className="flex min-h-[420px] flex-col gap-3 p-5">
          <div className="flex items-center justify-between">
            <Badge tone="lavender">Later</Badge>
            <Badge>Founding member perk</Badge>
          </div>
          <div className="font-display text-[26px] tracking-[-0.03em]">
            Boop Pro
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-[38px] font-semibold leading-none tracking-[-0.05em]">
              $8
            </span>
            <span className="text-xs font-medium text-mauve">
              / month, maybe
            </span>
          </div>
          <p className="text-[11.5px] leading-relaxed text-mauve">
            For people who want the full history and more AI clients.
          </p>
          <ul className="mt-1 flex flex-col gap-2 text-[12px] text-mauve">
            {[
              "Unlimited history",
              "Unlimited AI clients",
              "Priority sync",
              "Routines + weekly reviews",
              "Founding members free",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-lavender" />
                {item}
              </li>
            ))}
          </ul>
          <a
            href="mailto:hello@boop.app?subject=Boop%20Pro%20waitlist"
            className={buttonClass({
              variant: "primary",
              size: "sm",
              className: "mt-auto",
            })}
          >
            Join the waitlist
          </a>
        </Card>
      </div>

      <Card className="mt-3 p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-[15px] font-semibold tracking-[-0.02em]">
            Your connection
          </h3>
          <Badge tone="sage">
            <span className="size-1.5 rounded-full bg-sage" /> Live
          </Badge>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["Source", "Boop Helper"],
            ["Last sync", lastSync],
            ["History", `${snapshot.daily.length} days`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-surface-2 p-3">
              <div className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-mauve">
                {label}
              </div>
              <div className="mt-1 text-[13px] font-semibold text-plum">
                {value}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 flex items-start gap-2 text-[10.5px] leading-relaxed text-mauve">
          <Icon name="info" className="mt-0.5 size-3.5 shrink-0" />
          No billing in beta. No card. Delete everything anytime.
        </p>
      </Card>
    </div>
  );
}
