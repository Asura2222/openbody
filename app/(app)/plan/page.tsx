import { Icon } from "@/components/icons";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCurrentUserId } from "@/lib/current-user";
import { emptySnapshot, readSnapshotForUser } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function PlanPage() {
  const userId = await getCurrentUserId();
  const snapshot = userId ? await readSnapshotForUser(userId) : emptySnapshot();
  const lastSync = snapshot.freshness.lastSyncAt
    ? new Date(snapshot.freshness.lastSyncAt).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "Never";
  const hasData = snapshot.daily.length > 0;
  const stale = snapshot.freshness.stale || !hasData;

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <SectionHeading
        eyebrow="Plan"
        title="No subscription to your own data."
        description="OpenBody is open source and free in this private beta. Self-host it, or use this hosted beta while we build."
      />

      <div className="grid gap-3 lg:grid-cols-2">
        <Card className="flex min-h-[420px] flex-col gap-3 border-rose/30 bg-[linear-gradient(180deg,var(--color-surface),var(--color-rose-soft))] p-5">
          <div className="flex items-center justify-between">
            <Badge tone="sage">Current</Badge>
            <Badge tone="dark">Private beta</Badge>
          </div>
          <div className="font-display text-[26px] tracking-[-0.03em]">
            OpenBody Beta
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-[38px] font-semibold leading-none tracking-[-0.05em]">
              $0
            </span>
            <span className="text-xs font-medium text-mauve">
              while we build
            </span>
          </div>
          <p className="text-[11.5px] leading-relaxed text-mauve">
            Everything that exists today. No card, no trial countdown, no
            paywall between you and your own readings.
          </p>
          <ul className="mt-1 flex flex-col gap-2 text-[12px] text-mauve">
            {[
              "Your wearable summaries, not a lock-in",
              "Read-only MCP link for any AI client",
              "Every metric your strap reports in this sync",
              "Local-first Helper on your Mac",
              "No ads and no resale of your data",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-rose" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-auto rounded-xl border border-line bg-surface/70 p-3 text-[10.5px] leading-relaxed text-mauve">
            The app is free because it is early. If hosting ever needs to be
            paid, it will be for hosting — not for access to your data.
          </div>
        </Card>

        <Card className="flex min-h-[420px] flex-col gap-3 p-5">
          <div className="flex items-center justify-between">
            <Badge tone="lavender">Open source</Badge>
            <Badge>AGPL-3.0</Badge>
          </div>
          <div className="font-display text-[26px] tracking-[-0.03em]">
            OpenBody, self-hosted
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-[38px] font-semibold leading-none tracking-[-0.05em]">
              Yours
            </span>
            <span className="text-xs font-medium text-mauve">
              to run, inspect, and change
            </span>
          </div>
          <p className="text-[11.5px] leading-relaxed text-mauve">
            The repo is open under AGPL-3.0. Run the stack yourself, keep the
            data where you want it, and change the parts that do not fit.
          </p>
          <ul className="mt-1 flex flex-col gap-2 text-[12px] text-mauve">
            {[
              "No proprietary data format",
              "No mandatory hosted account",
              "No feature held back from self-hosters",
              "Bring other wearables and health sources over time",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-lavender" />
                {item}
              </li>
            ))}
          </ul>
          <a
            href="https://www.gnu.org/licenses/agpl-3.0.html"
            target="_blank"
            rel="noreferrer"
            className={buttonClass({
              variant: "ghost",
              size: "sm",
              className: "mt-auto",
            })}
          >
            Read the license
            <Icon name="external" className="size-3.5" />
          </a>
        </Card>
      </div>

      <Card className="mt-3 p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-[15px] font-semibold tracking-[-0.02em]">
            Your connection
          </h3>
          <Badge tone={stale ? "neutral" : "sage"}>
            <span
              className={`size-1.5 rounded-full ${stale ? "bg-faint" : "bg-sage"}`}
            />
            {!hasData ? "No data yet" : stale ? "Data is old" : "Live"}
          </Badge>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["Source", !hasData ? "Not connected" : stale ? "Imported history" : "Helper · local collector"],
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
