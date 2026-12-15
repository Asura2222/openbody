import type { Metadata } from "next";
import Link from "next/link";

import { Icon, type IconName } from "@/components/icons";
import { Logo } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
  },
};

const path = [
  {
    icon: "heart" as IconName,
    label: "Your wearable",
    note: "Sleep, recovery, HRV, strain",
  },
  {
    icon: "moon" as IconName,
    label: "Overnight summaries",
    note: "Built while you sleep",
  },
  {
    icon: "lock" as IconName,
    label: "Your Mac",
    note: "Raw samples stay here",
  },
  {
    icon: "link" as IconName,
    label: "One read-only link",
    note: "No writes back",
  },
  {
    icon: "spark" as IconName,
    label: "ChatGPT or Claude",
    note: "Ask in plain language",
  },
];

const principles = [
  {
    title: "Local-first",
    text: "Raw wearable samples stay in the Helper on your Mac. Only daily summaries sync.",
    icon: "lock" as IconName,
  },
  {
    title: "Read-only",
    text: "The AI gets one token that can read summaries. It cannot write to your strap or your Mac.",
    icon: "shield" as IconName,
  },
  {
    title: "Open source",
    text: "AGPL-3.0. Read the code, self-host it, or change the parts that do not fit.",
    icon: "terminal" as IconName,
  },
  {
    title: "No subscription",
    text: "Free in beta. No paywall between you and the data your own body made.",
    icon: "check" as IconName,
  },
];

const faq = [
  {
    q: "Is OpenBody a medical device?",
    a: "No. It is a wellness and self-tracking tool. Scores, digests and AI answers are not diagnosis, treatment, or medical advice. In an emergency, call your local emergency number.",
  },
  {
    q: "Which wearables work?",
    a: "The first build targets Whoop 4.0/5.0 data through the macOS Helper and a local health store. Broader wearable and health-record sources are on the roadmap. Live BLE pairing is the next slice.",
  },
  {
    q: "Is it really free?",
    a: "The beta is free and the code is AGPL-3.0. If hosting ever needs to be paid, it will be for hosting — not for access to your own data.",
  },
  {
    q: "What happens to my data?",
    a: "Raw samples stay on your Mac. Daily summaries are stored in the hosted Convex database so your AI can read them. You can export or delete the synced summaries from Settings.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cream">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <Logo />
        <nav className="flex items-center gap-1.5 text-[11px] font-medium text-mauve">
          <Link
            href="/about"
            className="hidden rounded-full px-3 py-2 transition hover:bg-surface-2 hover:text-plum sm:inline-flex"
          >
            About
          </Link>
          <a
            href="https://github.com/Asura2222/openbody"
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-full px-3 py-2 transition hover:bg-surface-2 hover:text-plum sm:inline-flex"
          >
            GitHub
          </a>
          <Link
            href="/sign-in"
            className="rounded-full px-3 py-2 transition hover:bg-surface-2 hover:text-plum"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className={buttonClass({ variant: "primary", size: "sm" })}
          >
            Create account
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 pb-14 pt-8 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:pb-20 lg:pt-14">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="rose">Open beta</Badge>
              <Badge>Free for the first 1,000</Badge>
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-faint">
                macOS · AGPL-3.0
              </span>
            </div>

            <h1 className="mt-4 max-w-[12ch] font-display text-[clamp(42px,7vw,76px)] leading-[0.94] tracking-[-0.05em]">
              Ask your AI about your body.
            </h1>
            <h2 className="mt-3 max-w-[34ch] font-display text-[clamp(22px,3.2vw,32px)] leading-[1.08] tracking-[-0.03em] text-rose-ink">
              An open-source alternative to a Whoop subscription.
            </h2>
            <p className="mt-3 max-w-[54ch] text-[14px] leading-relaxed text-mauve">
              Bring your Whoop 4.0/5.0 data. Keep the raw stream on your Mac.
              Ask ChatGPT or Claude about sleep, recovery, and training. No
              subscription lock-in, no app to live in.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/sign-up"
                className={buttonClass({ variant: "primary", size: "lg" })}
              >
                Create your account
                <Icon name="right" className="size-4" />
              </Link>
              <a
                href="#how"
                className={buttonClass({ variant: "ghost", size: "lg" })}
              >
                See how it works
              </a>
            </div>
            <p className="mt-2 text-[10px] text-faint">
              <a
                href="/downloads/OpenBody-Helper-macOS.zip"
                download
                className="font-semibold text-rose-ink underline decoration-rose/40 underline-offset-2"
              >
                Download the Mac helper
              </a>{" "}
              · macOS 13+ · unsigned beta
            </p>
            <p className="mt-1.5 max-w-[54ch] text-[10px] leading-relaxed text-faint">
              First launch: right-click OpenBody Helper → Open, or allow it in
              System Settings → Privacy &amp; Security → Open Anyway.
            </p>
            <p className="mt-4 max-w-[54ch] text-[11px] leading-relaxed text-mauve">
              Free while in open beta. No card required. Sign up now — the
              first 1,000 accounts get full access.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10.5px] text-mauve">
              <Link href="/about" className="inline-flex items-center gap-1">
                About the maker
              </Link>
              <a
                href="https://github.com/Asura2222/openbody"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1"
              >
                Source code
              </a>
              <span className="inline-flex items-center gap-1 text-faint">
                <Icon name="lock" className="size-3" />
                Read-only
              </span>
            </div>
            <p className="mt-2 text-[9px] text-faint">
              Independent project. Not affiliated with Whoop.
            </p>
          </div>

          <div className="relative">
            <div className="pointer-events-none absolute -inset-6 -z-10 rounded-[48px] bg-[radial-gradient(circle_at_70%_30%,var(--color-rose-soft),transparent_68%)]" />
            <Card className="overflow-hidden p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-mauve">
                  The private path
                </span>
                <Badge tone="sage">Read-only</Badge>
              </div>
              <div className="mt-3 space-y-1.5">
                {path.map((item, index) => (
                  <div key={item.label} className="flex items-center gap-3 rounded-xl px-2 py-2">
                    <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-surface-2 text-plum">
                      <Icon name={item.icon} className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11.5px] font-semibold">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-[9.5px] text-faint">
                        {item.note}
                      </span>
                    </span>
                    <span className="font-mono text-[8px] text-faint">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-2xl border border-line bg-surface-2/60 p-3 text-[10px] leading-relaxed text-mauve">
                No ads. No resale. No model training on your data. Just a
                private link you can revoke.
              </div>
            </Card>
          </div>
        </section>

        <section id="how" className="border-y border-line bg-surface/60">
          <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
            <div className="max-w-2xl">
              <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-rose-ink">
                How it works
              </div>
              <h2 className="mt-2 font-display text-[clamp(30px,4vw,44px)] leading-none tracking-[-0.04em]">
                One pair. One link. Any AI.
              </h2>
              <p className="mt-3 max-w-[58ch] text-[12.5px] leading-relaxed text-mauve">
                The Mac does the collecting. The hosted app does the relaying.
                Your AI only ever sees the summaries you choose to share.
              </p>
            </div>

            <div className="mt-7 grid gap-3 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Install the Helper",
                  text: "The macOS Helper reads your local health store, keeps raw samples on your Mac, and prepares daily summaries.",
                },
                {
                  step: "02",
                  title: "Sync the summary",
                  text: "Only the daily metrics, sleep sessions and workouts leave your Mac. The hosted app stores them in Convex.",
                },
                {
                  step: "03",
                  title: "Ask your AI",
                  text: "Add the read-only MCP endpoint to ChatGPT, Claude, Cursor, or Claude Code. Ask in plain language.",
                },
              ].map((item) => (
                <Card key={item.step} className="p-5">
                  <div className="font-display text-[26px] leading-none text-rose-ink/70">
                    {item.step}
                  </div>
                  <h3 className="mt-3 text-[14px] font-semibold tracking-[-0.01em]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-mauve">
                    {item.text}
                  </p>
                </Card>
              ))}
            </div>

            <p className="mt-4 flex items-start gap-2 text-[10px] leading-relaxed text-faint">
              <Icon name="info" className="mt-0.5 size-3.5 shrink-0" />
              Live BLE pairing is the next slice. Today the Helper reads your local
              health store; missing sleep/recovery data is shown as missing, not invented.
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-rose-ink">
                Built for ownership
              </div>
              <h2 className="mt-2 font-display text-[clamp(30px,4vw,44px)] leading-none tracking-[-0.04em]">
                Your body is not a subscription.
              </h2>
            </div>
            <Badge tone="lavender">Open source · AGPL-3.0</Badge>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((item) => (
              <Card key={item.title} className="p-4">
                <span className="grid size-8 place-items-center rounded-[10px] bg-surface-2 text-plum">
                  <Icon name={item.icon} className="size-4" />
                </span>
                <h3 className="mt-3 text-[13px] font-semibold">{item.title}</h3>
                <p className="mt-1 text-[10.5px] leading-relaxed text-mauve">
                  {item.text}
                </p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6 lg:pb-16">
          <div className="overflow-hidden rounded-card border border-line bg-plum p-5 text-on-plum sm:p-7">
            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-on-plum/55">
                  Built in the open
                </div>
                <h2 className="mt-2 max-w-[18ch] font-display text-[clamp(28px,4vw,40px)] leading-[0.98] tracking-[-0.04em]">
                  Read the code. Run it yourself.
                </h2>
                <p className="mt-3 max-w-[56ch] text-[11.5px] leading-relaxed text-on-plum/70">
                  OpenBody is AGPL-3.0. The repository includes the web app, the
                  Convex backend and the macOS Helper. Built by James Win at
                  TalentOS.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://github.com/Asura2222/openbody"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-on-plum px-4 py-2.5 text-[11px] font-semibold text-plum transition hover:opacity-90"
                >
                  GitHub
                  <Icon name="external" className="size-3.5" />
                </a>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-full border border-on-plum/25 px-4 py-2.5 text-[11px] font-semibold text-on-plum transition hover:bg-on-plum/10"
                >
                  About James
                  <Icon name="right" className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6 lg:pb-16">
          <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr] lg:items-start">
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-rose-ink">
                Questions
              </div>
              <h2 className="mt-2 font-display text-[clamp(28px,4vw,40px)] leading-none tracking-[-0.04em]">
                The honest version.
              </h2>
              <p className="mt-3 max-w-[40ch] text-[11.5px] leading-relaxed text-mauve">
                No diagnostic claims, no mystery scores. If something is not
                built yet, it says so.
              </p>
            </div>
            <div className="divide-y divide-line border-y border-line">
              {faq.map((item) => (
                <details key={item.q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[12.5px] font-semibold [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <Icon
                      name="chev"
                      className="mt-0.5 size-3.5 shrink-0 text-faint transition group-open:rotate-90"
                    />
                  </summary>
                  <p className="mt-2 max-w-[62ch] text-[11.5px] leading-relaxed text-mauve">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-line bg-surface/60">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-5 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:py-14">
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-rose-ink">
                Open beta · first 1,000 free
              </div>
              <h2 className="mt-2 font-display text-[clamp(30px,4vw,42px)] leading-none tracking-[-0.04em]">
                Your body. Your data. Your account.
              </h2>
              <p className="mt-2 max-w-[50ch] text-[11.5px] leading-relaxed text-mauve">
                Create an account, download the Mac helper, and connect your AI.
                Free for the first 1,000 accounts. No card required.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/sign-up"
                className={buttonClass({ variant: "primary", size: "lg" })}
              >
                Create your account
                <Icon name="right" className="size-4" />
              </Link>
              <a
                href="/downloads/OpenBody-Helper-macOS.zip"
                download
                className={buttonClass({ variant: "ghost", size: "lg" })}
              >
                Download Mac app
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 py-8 text-[9.5px] leading-relaxed text-faint sm:px-6">
        <p>
          OpenBody is a wellness tool, not a medical device. It does not
          diagnose or treat anything, and it is not a substitute for medical
          advice.
          <span className="mx-1.5 text-line-strong">·</span>
          <Link href="/legal/terms" className="underline underline-offset-2 hover:text-mauve">
            Terms
          </Link>
          <span className="mx-1"> </span>
          <Link href="/legal/privacy" className="underline underline-offset-2 hover:text-mauve">
            Privacy
          </Link>
        </p>
        <p className="mt-2">
          Made with love by{" "}
          <Link href="/about" className="font-medium text-mauve underline decoration-line-strong underline-offset-2 hover:text-plum">
            James Win
          </Link>
          <span className="mx-1.5 text-line-strong">·</span>
          <a
            href="https://jameswin.capital"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-mauve"
          >
            jameswin.capital
          </a>
          <span className="mx-1.5 text-line-strong">·</span>
          <a
            href="https://talentos.so"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-mauve"
          >
            TalentOS
          </a>
        </p>
      </footer>
    </div>
  );
}
