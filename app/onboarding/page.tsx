import Link from "next/link";

import { CodeBlock } from "@/components/affect/code-block";
import { CopyInstall } from "@/components/copy-install";
import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { SyncStatus } from "@/components/sync-status";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyField } from "@/components/ui/copy-field";
import { getCurrentUserId } from "@/lib/current-user";
import { syncTokenFor } from "@/lib/user-tokens";

export const metadata = {
  title: "Setup",
  robots: { index: false, follow: false },
};

const steps = [
  { label: "Create your OpenBody", sub: "Account ready", state: "done" as const },
  { label: "Install the OpenBody Helper", sub: "Mac app + token", state: "active" as const },
  { label: "Connect your AI", sub: "MCP link", state: "todo" as const },
];

export default async function OnboardingPage() {
  const userId = await getCurrentUserId();
  const syncToken = userId ? syncTokenFor(userId) : "";

  return (
    <div className="min-h-screen bg-cream">
      <div className="mx-auto max-w-[1000px] px-4 py-6 sm:px-6">
        <div className="flex items-center justify-between">
          <Logo />
          <Link
            href="/app"
            className="text-[11px] font-medium text-mauve hover:text-plum"
          >
            Back to app
          </Link>
        </div>

        <div className="mt-8 h-1.5 overflow-hidden rounded-full bg-surface-3">
          <div className="h-full w-2/3 rounded-full bg-rose" />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr] lg:items-start">
          <div className="grid gap-2 lg:flex lg:flex-col">
            {steps.map((step, index) => (
              <div
                key={step.label}
                className={
                  step.state === "active"
                    ? "flex items-start gap-2.5 rounded-[14px] border border-line bg-surface px-3 py-2.5 shadow-[0_18px_40px_-30px_rgba(46,36,48,.3)]"
                    : "flex items-start gap-2.5 rounded-[14px] px-3 py-2.5 text-mauve"
                }
              >
                <span
                  className={
                    step.state === "done"
                      ? "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sage-soft text-sage"
                      : step.state === "active"
                        ? "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-plum font-mono text-[10px] text-on-plum"
                        : "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-line-strong font-mono text-[10px]"
                  }
                >
                  {step.state === "done" ? (
                    <Icon name="check" className="size-3" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span>
                  <span className="block text-[13px] font-medium text-plum">
                    {step.label}
                  </span>
                  <span className="mt-0.5 block text-[10.5px] text-faint">
                    {step.sub}
                  </span>
                </span>
              </div>
            ))}
          </div>

          <Card className="p-6 sm:p-7">
            <div className="font-mono text-[10px] uppercase tracking-[0.13em] text-mauve">
              Step 2 of 3
            </div>
            <h1 className="mt-2 font-display text-[clamp(30px,4vw,42px)] leading-none tracking-[-0.03em]">
              Install the OpenBody Helper.
            </h1>
            <p className="mt-3 max-w-[52ch] text-[13px] leading-relaxed text-mauve">
              The OpenBody Helper is an unsigned beta build. Download the Mac app,
              paste your sync token, and it syncs daily summaries every 15
              minutes. It reads the last 14 days from your Mac’s local health
              store. Direct BLE pairing is the next slice. No other collector
              app to install.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <CopyInstall />
              <a
                href="/downloads/OpenBody-Helper-macOS.zip"
                download
                className={buttonClass({ variant: "ghost", size: "md" })}
              >
                Download Mac app
              </a>
              <span className="text-[10.5px] text-faint">
                macOS 13+ · unsigned beta · reads your local health store
              </span>
            </div>
            <p className="mt-2 max-w-[58ch] text-[10px] leading-relaxed text-faint">
              macOS blocks unsigned apps on first launch. Right-click OpenBody
              Helper → Open, or allow it in System Settings → Privacy &amp;
              Security → Open Anyway.
            </p>

            <div className="mt-3">
              <CodeBlock
                code={`# from the OpenBody repo
OPENBODY_SYNC_TOKEN=<your sync token> pnpm helper install
pnpm helper pair
pnpm helper sync

# check it any time
pnpm helper status`}
                language="bash"
                filename="Terminal"
                wrap
              />
            </div>

            {syncToken ? (
              <div className="mt-3">
                <CopyField label="Your Helper sync token" value={syncToken} masked />
                <p className="mt-1.5 text-[9.5px] leading-relaxed text-faint">
                  Keep this private. It only writes your own summaries to your
                  own account.
                </p>
              </div>
            ) : null}

            <div className="mt-4">
              <SyncStatus />
            </div>

            <p className="mt-3 flex items-start gap-2 text-[10.5px] leading-relaxed text-mauve">
              <Icon name="info" className="mt-0.5 size-3.5 shrink-0" />
              Open beta: the Helper reads your local health store until direct BLE
              pairing ships. The raw-data boundary is already in place.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Link
                href="/app"
                className={buttonClass({ variant: "ghost", size: "sm" })}
              >
                Back
              </Link>
              <Link
                href="/app"
                className={buttonClass({ variant: "ghost", size: "sm" })}
              >
                I’ll do this later
              </Link>
              <Link
                href="/connect"
                className={buttonClass({
                  variant: "primary",
                  size: "sm",
                  className: "ml-auto",
                })}
              >
                Continue
                <Icon name="right" className="size-3.5" />
              </Link>
            </div>
          </Card>
        </div>

        <p className="mt-5 flex items-start gap-2 text-[10.5px] leading-relaxed text-mauve">
          <Icon name="shield" className="mt-0.5 size-3.5 shrink-0" />
          This is a one-time setup. The helper only reads your strap and writes to
          a local database. It never writes back.
        </p>
      </div>
    </div>
  );
}
