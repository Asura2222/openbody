"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon, type IconName } from "@/components/icons";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/cn";

const nav: Array<{ href: string; label: string; icon: IconName }> = [
  { href: "/", label: "Today", icon: "grid" },
  { href: "/feed", label: "Feed", icon: "feed" },
  { href: "/connect", label: "Connect AI", icon: "link" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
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

  return (
    <div className="min-h-screen bg-cream">
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px]">
        <aside className="hidden w-[228px] shrink-0 flex-col border-r border-line bg-[linear-gradient(180deg,#fbf8f1,#faf6ec)] px-3.5 py-5 lg:flex">
          <div className="px-1.5">
            <Logo />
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
                      ? "bg-plum text-white"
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
                JW
              </span>
              <div>
                <div className="text-[11px] font-semibold text-plum">James Win</div>
                <div className="text-[9.5px] text-faint">Personal</div>
              </div>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 pb-28 lg:pb-0">{children}</main>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/90 backdrop-blur-lg lg:hidden"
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
