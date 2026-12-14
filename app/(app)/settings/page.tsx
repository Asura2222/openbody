import type { ReactNode } from "react";

import { ProgressTracker } from "@/components/affect/progress-tracker";
import { DeleteData } from "@/components/delete-data";
import { RefreshData } from "@/components/refresh-data";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { readSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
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
        eyebrow="Settings"
        title="Keep it boring. Keep it yours."
        description="Sync, data, and access. Nothing hidden."
      />

      <div className="grid gap-3 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-3">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold tracking-[-0.02em]">
                Profile
              </h3>
              <Badge tone="lavender">Personal</Badge>
            </div>
            <div className="mt-3 divide-y divide-line">
              <Row label="James Win" sub="james@boop.app" />
              <Row label="Timezone" sub={snapshot.timezone} />
              <Row label="Units" sub="Metric" />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold tracking-[-0.02em]">
                Sync
              </h3>
              <Badge tone="sage">
                <span className="size-1.5 rounded-full bg-sage" /> Healthy
              </Badge>
            </div>
            <div className="mt-3 divide-y divide-line">
              <Row label="Every 15 minutes" sub="While your Mac is awake" />
              <Row
                label="Last sync"
                sub={`${lastSync} · ${snapshot.daily.length} days of data`}
                action={<RefreshData />}
              />
              <Row
                label="Source"
                sub="Boop Helper on your Mac · local SQLite"
                badge="Boop"
              />
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-3">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold tracking-[-0.02em]">
                Data
              </h3>
              <Badge>Read-only</Badge>
            </div>
            <div className="mt-3 divide-y divide-line">
              <Row
                label="Export everything"
                sub="JSON · daily summaries, sleep, workouts"
                action={
                  <a
                    href="/api/export"
                    download
                    className={buttonClass({ variant: "ghost", size: "sm" })}
                  >
                    Export
                  </a>
                }
              />
              <Row
                label="Delete all data"
                sub="Removes synced summaries. Your Mac is untouched."
                action={<DeleteData />}
              />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold tracking-[-0.02em]">
                Access
              </h3>
              <Badge>Personal</Badge>
            </div>
            <p className="mt-3 text-[11.5px] leading-relaxed text-mauve">
              Your AI clients use one read-only token. Add ChatGPT, Claude,
              Cursor, or Claude Code from the Connect AI page.
            </p>
            <a
              href="/connect"
              className={buttonClass({
                variant: "primary",
                size: "sm",
                className: "mt-3 w-full",
              })}
            >
              Connect AI
            </a>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold tracking-[-0.02em]">
                About
              </h3>
              <Badge>v0.1</Badge>
            </div>
            <div className="mt-3 divide-y divide-line">
              <Row
                label="License"
                sub="AGPL-3.0 · private beta"
                action={
                  <a
                    href="https://www.gnu.org/licenses/agpl-3.0.html"
                    target="_blank"
                    rel="noreferrer"
                    className={buttonClass({ variant: "ghost", size: "sm" })}
                  >
                    View
                  </a>
                }
              />
              <Row
                label="Works with Whoop 4.0/5.0 straps. Not affiliated."
                sub="Boop pairs with your own device."
              />
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-3">
        <ProgressTracker
          title="Setup"
          steps={[
            {
              id: "helper",
              label: "Install the Boop Helper",
              done: snapshot.daily.length > 0,
            },
            {
              id: "pair",
              label: "Pair your strap",
              done: snapshot.daily.length > 0,
            },
            {
              id: "ai",
              label: "Connect your AI",
              done: false,
            },
          ]}
        />
      </div>
    </div>
  );
}

function Row({
  label,
  sub,
  action,
  badge,
}: {
  label: string;
  sub?: string;
  action?: ReactNode;
  badge?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3 text-[12px]">
      <div className="min-w-0 flex-1">
        <div className="break-words font-semibold text-plum">{label}</div>
        {sub ? (
          <div className="mt-0.5 break-words text-[10.5px] leading-relaxed text-mauve">
            {sub}
          </div>
        ) : null}
      </div>
      {badge ? <Badge>{badge}</Badge> : null}
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
