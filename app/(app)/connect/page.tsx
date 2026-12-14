import { ConnectTabs } from "@/components/connect-tabs";
import { Icon } from "@/components/icons";
import { SectionHeading } from "@/components/section-heading";
import { TestConnection } from "@/components/test-connection";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CopyField } from "@/components/ui/copy-field";

export const dynamic = "force-dynamic";

export default function ConnectPage() {
  const endpoint =
    process.env.BOOP_MCP_URL ?? "http://localhost:3000/api/mcp";
  const token = process.env.BOOP_DEV_TOKEN ?? "boop_sk_dev";

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <SectionHeading
        eyebrow="Connect AI"
        title="One endpoint. One token. Read-only."
        description="Add Boop to ChatGPT, Claude, Cursor, or Claude Code. Boop can read your daily summaries; it cannot write to your strap, your helper, or your Mac."
      />

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <Card className="flex flex-col gap-4 p-5">
            <CopyField label="MCP endpoint" value={endpoint} />
            <CopyField label="Personal token" value={token} masked />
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
    </div>
  );
}
