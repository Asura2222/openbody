import { redirect } from "next/navigation";

import { ConnectTabs } from "@/components/connect-tabs";
import { FeedGrid } from "@/components/feed-grid";
import { Icon } from "@/components/icons";
import { SectionHeading } from "@/components/section-heading";
import { TestConnection } from "@/components/test-connection";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CopyField } from "@/components/ui/copy-field";
import { getCurrentUserId } from "@/lib/current-user";
import { mcpTokenFor, syncTokenFor } from "@/lib/user-tokens";

export const dynamic = "force-dynamic";

export default async function ConnectPage() {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/sign-in");

  const endpoint =
    process.env.OPENBODY_MCP_URL ?? "http://localhost:3000/api/mcp";
  const token = mcpTokenFor(userId);
  const syncToken = syncTokenFor(userId);

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <SectionHeading
        eyebrow="Connect AI"
        title="One endpoint. One token. Read-only."
        description="Add OpenBody to ChatGPT, Claude, Cursor, or Claude Code. OpenBody can read your daily summaries; it cannot write to your strap, your helper, or your Mac."
      />

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <Card className="flex flex-col gap-4 p-5">
            <CopyField label="MCP endpoint" value={endpoint} />
            <CopyField label="Your MCP token" value={token} masked />
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="sage">
                <Icon name="lock" className="size-3" /> Read-only
              </Badge>
              <Badge>Personal</Badge>
            </div>
            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-mauve">
              <Icon name="info" className="mt-0.5 size-3.5 shrink-0" />
              Keep this token private. It only grants read access to your daily
              summaries. Nothing can be written back to your strap or your Mac.
            </p>
          </Card>

          <Card className="p-5">
            <div className="text-[13px] font-semibold">Helper sync token</div>
            <div className="mt-1 text-[10.5px] leading-relaxed text-mauve">
              Give this to your Mac Helper as <code className="font-mono text-[10px]">OPENBODY_SYNC_TOKEN</code>.
              It only writes your own summaries to your own account.
            </div>
            <div className="mt-3">
              <CopyField label="Your sync token" value={syncToken} masked />
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-[13px] font-semibold">Test connection</div>
            <div className="mt-1 text-[10.5px] text-mauve">
              Checks the token and reads your data freshness.
            </div>
            <div className="mt-3">
              <TestConnection token={token} />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[
                "get_health_snapshot",
                "get_metric_series",
                "get_sleep_summary",
                "get_workout_summary",
                "get_data_freshness",
              ].map((tool) => (
                <span
                  key={tool}
                  className="rounded-md border border-line bg-surface-2 px-2 py-1 font-mono text-[9.5px] text-mauve"
                >
                  {tool}
                </span>
              ))}
            </div>
          </Card>
        </div>

        <Card className="p-5">
          <ConnectTabs endpoint={endpoint} token={token} />
        </Card>
      </div>

      <section id="prompts" className="mt-7 scroll-mt-6 border-t border-line pt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-mauve">
              Prompt library
            </div>
            <h2 className="mt-1 font-display text-[clamp(24px,3vw,32px)] leading-none tracking-[-0.03em]">
              Prompts that actually use your data.
            </h2>
            <p className="mt-2 max-w-[58ch] text-[12px] leading-relaxed text-mauve">
              Copy one into ChatGPT or Claude, or make it a routine that runs on
              its own. No prompt is tied to a specific client.
            </p>
          </div>
          <Badge tone="lavender">Included</Badge>
        </div>
        <FeedGrid />
      </section>
    </div>
  );
}
