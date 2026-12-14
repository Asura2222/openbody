import Link from "next/link";

import { CodeBlock } from "@/components/affect/code-block";
import { CopyInstall } from "@/components/copy-install";
import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { SyncStatus } from "@/components/sync-status";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const steps = [
  { label: "Create your Boop", sub: "Account ready", state: "done" as const },
  { label: "Install the Boop Helper", sub: "One download", state: "active" as const },
  { label: "Connect your AI", sub: "MCP link", state: "todo" as const },
];

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-cream">
      <div className="mx-auto max-w-[1000px] px-4 py-6 sm:px-6">
        <div className="flex items-center justify-between">
          <Logo />
          <Link
            href="/"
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
                        ? "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-plum font-mono text-[10px] text-white"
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
              Install the Boop Helper.
            </h1>
            <p className="mt-3 max-w-[52ch] text-[13px] leading-relaxed text-mauve">
              One download. The Boop Helper pairs with your strap over Bluetooth,
              keeps the raw data on your Mac, and syncs daily summaries every 15
              minutes. No other app to install.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <CopyInstall />
              <span className="text-[10.5px] text-faint">
                CLI · macOS 13+ · the app wrapper is next
              </span>
            </div>

            <p className="mt-4 flex items-start gap-2 text-[11.5px] leading-relaxed text-mauve">
              <Icon name="terminal" className="mt-0.5 size-3.5 shrink-0" />
              <span>
                Prefer the terminal? Run{" "}
                <span className="font-mono text-plum">npx boop</span>. It installs,
                pairs, and starts syncing.
              </span>
            </p>

            <div className="mt-3">
              <CodeBlock
                code={`# installs, pairs, and starts syncing
npx boop

# check it any time
npx boop status`}
                language="bash"
                filename="Terminal"
                wrap
              />
            </div>

            <div className="mt-4">
              <SyncStatus />
            </div>

            <p className="mt-3 flex items-start gap-2 text-[10.5px] leading-relaxed text-mauve">
              <Icon name="info" className="mt-0.5 size-3.5 shrink-0" />
              The helper pairs with your strap directly. Nothing else to install.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Link
                href="/"
                className={buttonClass({ variant: "ghost", size: "sm" })}
              >
                Back
              </Link>
              <Link
                href="/"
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
