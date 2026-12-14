"use client";

import { useEffect, useState } from "react";

import { Icon } from "@/components/icons";
import { relativeTime } from "@/lib/time";

type Status = { lastSyncAt: string | null; days: number };

export function SyncStatus() {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    let active = true;

    async function poll() {
      try {
        const response = await fetch("/api/status", { cache: "no-store" });
        const data = (await response.json()) as Status;
        if (active) setStatus(data);
      } catch {
        if (active) setStatus({ lastSyncAt: null, days: 0 });
      }
    }

    void poll();
    const timer = window.setInterval(() => void poll(), 4000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  if (!status) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-[11.5px] text-mauve">
        <span className="size-3.5 animate-spin rounded-full border-2 border-line border-t-rose" />
        Checking sync…
      </div>
    );
  }

  if (status.lastSyncAt) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-sage/30 bg-sage-soft/40 px-3 py-2.5 text-[11.5px] text-sage">
        <Icon name="check" className="size-3.5" />
        Synced {relativeTime(status.lastSyncAt)} · {status.days} days of data
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-[11.5px] text-mauve">
      <span className="size-3.5 animate-spin rounded-full border-2 border-line border-t-rose" />
      Waiting for first sync…
      <span className="ml-auto font-mono text-[9px] text-faint">
        usually under a minute
      </span>
    </div>
  );
}
