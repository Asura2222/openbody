"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";

export function DeleteData() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function remove() {
    if (
      !window.confirm(
        "Delete all synced summaries? Your Mac, strap, and helper config are untouched.",
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/delete", { method: "DELETE" });
      if (!response.ok) throw new Error("delete_failed");
      setDone(true);
      router.refresh();
    } catch {
      setDone(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="border-rose-soft text-rose-ink hover:bg-rose-soft"
      onClick={() => void remove()}
      disabled={busy}
    >
      {busy ? "Deleting…" : done ? "Deleted" : "Delete data"}
    </Button>
  );
}
