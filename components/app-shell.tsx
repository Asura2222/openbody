"use client";

import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon, type IconName } from "@/components/icons";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/cn";

const nav: Array<{ href: string; label: string; icon: IconName }> = [
  { href: "/app", label: "Today", icon: "grid" },
  { href: "/connect", label: "Connect AI", icon: "link" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/app") {
    return pathname === "/app" || pathname.startsWith("/metrics");
  }
  return pathname.startsWith(href);
}

export function AppShell({
  children,
  lastSyncLabel = "Not synced yet",
}: {
  children: React.ReactNode;
  lastSyncLabel?: string;
}) {
  const pathname = usePathname();
  const readingMode = pathname === "/digest";
  const { user } = useUser();
  const displayName =
    user?.fullName ?? user?.firstName ?? (user ? "OpenBody member" : "Private beta");
  const initials =
    (user?.firstName?.[0] ?? user?.fullName?.[0] ?? "O").toUpperCase() +
    (user?.lastName?.[0] ?? "");

  return (
    <div className="min-h-screen bg-cream">
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px]">
        <aside className="hidden w-[228px] shrink-0 flex-col border-r border-line bg-[linear-gradient(180deg,var(--color-surface),var(--color-cream))] px-3.5 py-5 lg:flex">
          <div className="px-1.5">
            <Logo href="/app" />
            <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.16em] text-faint">
              Own your body&apos;s data
            </p>
          </div>
          <nav className="mt-6 flex flex-col gap-1" aria-label="Main">
            {nav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-[11px] px-2.5 py-2.5 text-[12.5px] font-medium transition",
                    active
                      ? "bg-plum text-on-plum"
                      : "text-mauve hover:bg-surface-3 hover:text-plum",
                  )}
                >
                  <Icon name={item.icon} className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto flex flex-col gap-2.5">
            <div className="rounded-[14px] border border-line bg-surface p-2.5 text-[10.5px] text-mauve">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] uppercase tracking-[0.1em]">
                  Last sync
                </span>
                <span className="size-1.5 rounded-full bg-sage shadow-[0_0_0_3px_rgba(127,160,138,.16)]" />
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="truncate">{lastSyncLabel}</span>
                <span className="font-mono text-[9px] text-faint">15m</span>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-[10px] px-2 py-1.5">
              <span className="grid size-7 place-items-center rounded-full bg-rose-soft text-[10px] font-bold text-rose-ink">
                {initials}
              </span>
              <div className="min-w-0">
                <div className="truncate text-[11px] font-semibold text-plum">
                  {displayName}
                </div>
                <div className="text-[9.5px] text-faint">
                  {user ? "Personal" : "Local preview"}
                </div>
              </div>
            </div>
          </div>
        </aside>

        <main className={cn("min-w-0 flex-1", readingMode ? "pb-0" : "pb-28 lg:pb-0")}>
          {children}
          <footer className="border-t border-line px-4 py-4 text-[9.5px] leading-relaxed text-faint sm:px-6 lg:px-8">
            <p>
              OpenBody is a wellness tool, not a medical device. It does not
              diagnose or treat anything, and it is not a substitute for medical
              advice.
              <span className="mx-1.5 text-line-strong">·</span>
              <a className="underline decoration-line-strong underline-offset-2 hover:text-mauve" href="/legal/terms">
                Terms
              </a>
              <span className="mx-1"> </span>
              <a className="underline decoration-line-strong underline-offset-2 hover:text-mauve" href="/legal/privacy">
                Privacy
              </a>
            </p>
            <p className="mt-1.5">
              Made with love by{" "}
              <a
                href="/about"
                className="font-medium text-mauve underline decoration-line-strong underline-offset-2 hover:text-plum"
              >
                James Win
              </a>
              <span className="mx-1.5 text-line-strong">·</span>
              <a
                href="https://jameswin.capital"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-line-strong underline-offset-2 hover:text-mauve"
              >
                jameswin.capital
              </a>
              <span className="mx-1.5 text-line-strong">·</span>
              <a
                href="https://talentos.so"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-line-strong underline-offset-2 hover:text-mauve"
              >
                TalentOS
              </a>
            </p>
          </footer>
        </main>
      </div>

      <nav
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface lg:hidden",
          readingMode && "hidden",
        )}
        aria-label="Main"
      >
        <div
          className="mx-auto flex max-w-md items-center justify-around px-3 pt-1.5"
          style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom))" }}
        >
          {nav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-lg px-3 py-1.5 text-[8.5px] font-medium",
                  active ? "text-rose" : "text-faint",
                )}
              >
                <Icon name={item.icon} className="size-[19px]" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
