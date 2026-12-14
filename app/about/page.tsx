import type { Metadata } from "next";
import Link from "next/link";

import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "OpenBody is built by James Win, a founder and builder in San Francisco. Open source, local-first, no subscription to your own body data.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About OpenBody",
    description:
      "Built by James Win. Open source, local-first health data, no subscription.",
    url: "/about",
  },
};

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "James Win",
  url: "https://jameswin.capital",
  jobTitle: "Founder and builder",
  worksFor: {
    "@type": "Organization",
    name: "TalentOS",
    url: "https://talentos.so",
  },
  sameAs: [
    "https://jameswin.capital",
    "https://x.com/win22james",
    "https://github.com/Asura2222",
    "https://www.linkedin.com/in/james-win/",
  ],
};

const links = [
  { label: "jameswin.capital", href: "https://jameswin.capital" },
  { label: "TalentOS", href: "https://talentos.so" },
  { label: "X / Twitter", href: "https://x.com/win22james" },
  { label: "GitHub", href: "https://github.com/Asura2222" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/james-win/" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-cream">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
      />
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <Link
            href="/"
            className="rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] font-semibold text-mauve transition hover:text-plum"
          >
            Back to OpenBody
          </Link>
        </div>

        <main>
          <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_300px] lg:items-start">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-rose-ink">
              About OpenBody
            </div>
            <h1 className="mt-3 max-w-[13ch] font-display text-[clamp(38px,7vw,62px)] leading-[0.96] tracking-[-0.045em]">
              Your body. Your data. Built in the open.
            </h1>
            <p className="mt-5 max-w-[58ch] text-[13.5px] leading-relaxed text-mauve">
              OpenBody is a private beta for people who wear a health tracker and
              want their own data back. It keeps the raw stream on your Mac,
              syncs daily summaries, and gives ChatGPT, Claude, or any MCP client
              a read-only link. No subscription, no ads, no resale.
            </p>

            <div className="mt-8 border-t border-line pt-6">
              <h2 className="font-display text-[28px] tracking-[-0.03em]">
                Built by James Win.
              </h2>
              <p className="mt-3 max-w-[58ch] text-[12.5px] leading-relaxed text-mauve">
                James is a founder and builder in San Francisco, originally from
                Myanmar. He co-founded TalentOS, a multiplayer AI workspace, and
                writes at{" "}
                <a
                  href="https://jameswin.capital"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-rose-ink underline decoration-rose/40 underline-offset-2"
                >
                  jameswin.capital
                </a>
                . OpenBody started with a simple frustration: the data from your
                own body should not be rented back to you.
              </p>
              <p className="mt-3 max-w-[58ch] text-[12.5px] leading-relaxed text-mauve">
                The product is deliberately small: one private link, one
                read-only token, and a digest that tells you what the numbers
                mean without pretending to be a doctor.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href="https://jameswin.capital"
                  target="_blank"
                  rel="noreferrer"
                  className={buttonClass({ variant: "primary", size: "sm" })}
                >
                  jameswin.capital
                  <Icon name="external" className="size-3.5" />
                </a>
                <a
                  href="https://talentos.so"
                  target="_blank"
                  rel="noreferrer"
                  className={buttonClass({ variant: "ghost", size: "sm" })}
                >
                  TalentOS
                  <Icon name="external" className="size-3.5" />
                </a>
              </div>
            </div>

            <div className="mt-8 grid gap-2.5 sm:grid-cols-3">
              {[
                {
                  title: "Open source",
                  text: "AGPL-3.0. Read it, run it, change it.",
                },
                {
                  title: "Local-first",
                  text: "Raw samples stay on your Mac. Only summaries sync.",
                },
                {
                  title: "No subscription",
                  text: "Free in beta. No paywall between you and your data.",
                },
              ].map((item) => (
                <Card key={item.title} className="p-4">
                  <div className="text-[12px] font-semibold">{item.title}</div>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-mauve">
                    {item.text}
                  </p>
                </Card>
              ))}
            </div>

            <p className="mt-8 text-[11px] leading-relaxed text-mauve">
              OpenBody is a wellness tool, not a medical device, and does not
              provide medical advice. Read the{" "}
              <Link
                href="/legal/terms"
                className="font-semibold text-rose-ink underline decoration-rose/40 underline-offset-2"
              >
                Terms
              </Link>{" "}
              and{" "}
              <Link
                href="/legal/privacy"
                className="font-semibold text-rose-ink underline decoration-rose/40 underline-offset-2"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>

          <aside className="flex flex-col gap-3">
            <Card className="p-5">
              <div className="grid size-14 place-items-center rounded-2xl bg-rose-soft text-[18px] font-bold tracking-[-0.04em] text-rose-ink">
                JW
              </div>
              <div className="mt-3 font-display text-[24px] tracking-[-0.03em]">
                James Win
              </div>
              <div className="mt-1 text-[10px] text-mauve">
                Founder · builder · curious person
              </div>
              <div className="mt-4 divide-y divide-line border-y border-line">
                {links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-2 py-2.5 text-[11px] text-mauve transition hover:text-rose-ink"
                  >
                    <span>{link.label}</span>
                    <Icon name="external" className="size-3 text-faint" />
                  </a>
                ))}
              </div>
              <a
                href="mailto:win@talentos.so"
                className="mt-3 inline-flex text-[10.5px] font-semibold text-rose-ink"
              >
                win@talentos.so
              </a>
            </Card>

            <Card className="p-4">
              <Badge tone="sage">Private beta</Badge>
              <p className="mt-2 text-[10.5px] leading-relaxed text-mauve">
                OpenBody is in private beta. Accounts are self-serve, each
                account has its own data namespace, and the MCP endpoint is read-only and tokenized.
              </p>
            </Card>

            <p className="px-1 text-[9.5px] leading-relaxed text-faint">
              Made with love by James Win. OpenBody is built with the same care
              as{" "}
              <a
                href="https://talentos.so"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2 hover:text-mauve"
              >
                TalentOS
              </a>
              .
            </p>
          </aside>
        </div>

          <footer className="mt-12 border-t border-line pt-4 text-[9.5px] leading-relaxed text-faint">
            <span>OpenBody · {siteUrl().replace(/^https?:\/\//, "")}</span>
            <span className="mx-1.5">·</span>
            <span>Made with love by James Win</span>
            <span className="mx-1.5">·</span>
            <Link href="/legal/privacy" className="hover:text-mauve">
              Privacy
            </Link>
            <span className="mx-1.5">·</span>
            <Link href="/legal/terms" className="hover:text-mauve">
              Terms
            </Link>
          </footer>
        </main>
      </div>
    </div>
  );
}
