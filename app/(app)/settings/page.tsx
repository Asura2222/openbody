import { currentUser } from "@clerk/nextjs/server";
import type { ReactNode } from "react";

import { ProgressTracker } from "@/components/affect/progress-tracker";
import { DeleteData } from "@/components/delete-data";
import { LegalAcknowledgement } from "@/components/legal-acknowledgement";
import { RefreshData } from "@/components/refresh-data";
import { SectionHeading } from "@/components/section-heading";
import { ThemePicker } from "@/components/theme-picker";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCurrentUserId } from "@/lib/current-user";
import { emptySnapshot, readSnapshotForUser } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const userId = await getCurrentUserId();
  const snapshot = userId ? await readSnapshotForUser(userId) : emptySnapshot();
  const user = await currentUser().catch(() => null);
  const displayName = user?.fullName ?? user?.firstName ?? "OpenBody member";
  const email =
    user?.primaryEmailAddress?.emailAddress ?? "Local preview · no Clerk user";
  const lastSync = snapshot.freshness.lastSyncAt
    ? new Date(snapshot.freshness.lastSyncAt).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "Never";
  const latestDay = snapshot.daily.at(-1)?.day;
  const daysOld = latestDay
    ? Math.max(
        0,
        Math.round(
          (Date.now() - new Date(`${latestDay}T12:00:00Z`).getTime()) /
            86_400_000,
        ),
      )
    : null;
  const hasData = snapshot.daily.length > 0;
  const stale = !hasData || (daysOld ?? 0) > 2;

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
              <Row label={displayName} sub={email} />
              <Row label="Timezone" sub={snapshot.timezone} />
              <Row label="Units" sub="Metric · fixed in the beta" />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold tracking-[-0.02em]">
                Appearance
              </h3>
              <Badge tone="lavender">Display</Badge>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-mauve">
              System follows this Mac’s light or dark setting. Pick one to
              override it on this device.
            </p>
            <ThemePicker />
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold tracking-[-0.02em]">
                Sync
              </h3>
              <Badge tone={stale ? "neutral" : "sage"}>
                <span
                  className={`size-1.5 rounded-full ${stale ? "bg-faint" : "bg-sage"}`}
                />
                {!hasData ? "No data yet" : stale ? "Data is old" : "Healthy"}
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
                sub={
                  !hasData
                    ? "No sync yet · install the Helper"
                    : stale
                      ? `Imported history · latest day ${latestDay ?? "unknown"}`
                      : "OpenBody Helper · local collector"
                }
                badge={stale ? "Beta" : "OpenBody"}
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
                Legal & safety
              </h3>
              <Badge tone="rose">Read this</Badge>
            </div>
            <LegalAcknowledgement />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <a
                href="/legal/terms"
                target="_blank"
                className={buttonClass({ variant: "ghost", size: "sm" })}
              >
                Terms
              </a>
              <a
                href="/legal/privacy"
                target="_blank"
                className={buttonClass({ variant: "ghost", size: "sm" })}
              >
                Privacy
              </a>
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
                label="Creator"
                sub="James Win · jameswin.capital"
                action={
                  <a
                    href="/about"
                    className={buttonClass({ variant: "ghost", size: "sm" })}
                  >
                    About
                  </a>
                }
              />
              <Row
                label="James also builds"
                sub="TalentOS · a multiplayer AI workspace"
                action={
                  <a
                    href="https://talentos.so"
                    target="_blank"
                    rel="noreferrer"
                    className={buttonClass({ variant: "ghost", size: "sm" })}
                  >
                    Visit
                  </a>
                }
              />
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
                sub="OpenBody pairs with your own device."
              />
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-3">
        <ProgressTracker
          className="!max-w-none"
          title="Setup"
          steps={[
            {
              id: "helper",
              label: "Sync a first day from the Helper",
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
