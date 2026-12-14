"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Icon } from "@/components/icons";

type Stats = {
  cap: number;
  count: number;
  remaining: number;
  full: boolean;
};

type State = "idle" | "submitting" | "joined" | "existing" | "full" | "error";

export function WaitlistForm({
  compact = false,
  initialStats = null,
}: {
  compact?: boolean;
  initialStats?: Stats | null;
}) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [stats, setStats] = useState<Stats | null>(initialStats);
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/waitlist", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: Stats | null) => {
        if (active && data && typeof data.remaining === "number") setStats(data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "submitting") return;
    setState("submitting");
    setMessage("");
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      const data = (await response.json()) as
        | (Partial<Stats> & {
            ok?: boolean;
            existing?: boolean;
            full?: boolean;
            error?: string;
            message?: string;
          })
        | null;

      if (!response.ok) {
        setState("error");
        setMessage(
          data?.message ??
            (data?.error === "invalid_email"
              ? "That email does not look right."
              : "Something went wrong. Try again in a minute."),
        );
        return;
      }

      if (data?.full) {
        setState("full");
        setMessage("The first 1,000 spots are full.");
        if (typeof data.remaining === "number") {
          setStats({
            cap: data.cap ?? 1000,
            count: data.count ?? 1000,
            remaining: data.remaining,
            full: true,
          });
        }
        return;
      }

      if (data?.ok) {
        setState(data.existing ? "existing" : "joined");
        if (typeof data.remaining === "number") {
          setStats({
            cap: data.cap ?? 1000,
            count: data.count ?? 0,
            remaining: data.remaining,
            full: Boolean(data.full),
          });
        }
        setEmail("");
        return;
      }

      setState("error");
      setMessage("Something went wrong. Try again in a minute.");
    } catch {
      setState("error");
      setMessage("Could not reach the list. Try again in a minute.");
    }
  }

  const full = state === "full" || stats?.full === true;
  const joined = state === "joined" || state === "existing";
  const used = stats ? Math.min(100, Math.round((stats.count / stats.cap) * 100)) : 0;

  if (joined) {
    return (
      <div
        className="rounded-2xl border border-sage/30 bg-sage-soft/50 p-4"
        aria-live="polite"
      >
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sage text-on-plum">
            <Icon name="check" className="size-3.5" />
          </span>
          <div>
            <div className="text-[13px] font-semibold">
              {state === "existing"
                ? "You’re already on the list."
                : "You’re on the list."}
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-mauve">
              We’ll email you when an invite is ready. No spam, no newsletter,
              no sharing your address.
            </p>
            {stats ? (
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
                {stats.count.toLocaleString()} joined ·{" "}
                {stats.remaining.toLocaleString()} spots left
              </p>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="join" className={compact ? "" : "scroll-mt-24"}>
      <form onSubmit={submit} className="flex flex-col gap-2">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor="waitlist-email">
            Email address
          </label>
          <input
            id="waitlist-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="min-w-0 flex-1 rounded-full border border-line bg-surface px-4 py-3 text-[12px] text-plum placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose/30"
          />
          <label className="sr-only" htmlFor="waitlist-website">
            Website
          </label>
          <input
            id="waitlist-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            className="hidden"
            aria-hidden="true"
          />
          <button
            type="submit"
            disabled={state === "submitting" || full || email.trim().length === 0}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-rose px-5 py-3 text-[11.5px] font-semibold text-on-rose transition hover:bg-rose-ink disabled:pointer-events-none disabled:opacity-40"
          >
            {full
              ? "List is full"
              : state === "submitting"
                ? "Joining…"
                : "Join the first 1,000"}
            {!full && state !== "submitting" ? (
              <Icon name="right" className="size-3.5" />
            ) : null}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[9.5px] text-faint">
          <span>
            One email when your invite is ready. No spam.{" "}
            <Link href="/legal/privacy" className="underline underline-offset-2">
              Privacy
            </Link>
          </span>
          {stats ? (
            <span className="font-mono uppercase tracking-[0.08em]">
              {stats.remaining.toLocaleString()} of{" "}
              {stats.cap.toLocaleString()} left
            </span>
          ) : (
            <span className="font-mono uppercase tracking-[0.08em]">
              1,000 seats
            </span>
          )}
        </div>

        {stats ? (
          <div
            className="h-1.5 overflow-hidden rounded-full bg-surface-3"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={stats.cap}
            aria-valuenow={stats.count}
            aria-label="Waitlist capacity used"
          >
            <div
              className="h-full rounded-full bg-rose"
              style={{ width: `${used}%` }}
            />
          </div>
        ) : null}

        {message ? (
          <p
            className={`text-[10.5px] ${state === "error" || state === "full" ? "text-rose-ink" : "text-mauve"}`}
            aria-live="polite"
          >
            {message}
          </p>
        ) : null}
      </form>
    </div>
  );
}
