"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";

export function RefreshData() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);

  function refresh() {
    startTransition(() => {
      router.refresh();
      setDone(true);
      window.setTimeout(() => setDone(false), 1400);
    });
  }

  return (
    <Button variant="ghost" size="sm" onClick={refresh} disabled={pending}>
      {pending ? "Refreshing…" : done ? "Refreshed" : "Refresh data"}
    </Button>
  );
}
