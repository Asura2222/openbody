"use client";

import { useState } from "react";

import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";

type Result =
  | { status: "idle" }
  | { status: "testing" }
  | { status: "ok"; latencyMs: number; tools: number }
  | { status: "error"; message: string };

export function TestConnection({ token }: { token: string }) {
  const [result, setResult] = useState<Result>({ status: "idle" });

  async function test() {
    setResult({ status: "testing" });
    try {
      const response = await fetch("/api/mcp/health", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = (await response.json()) as {
        ok?: boolean;
        latencyMs?: number;
        tools?: number;
      };
      if (!response.ok || !data.ok) {
        throw new Error("The endpoint rejected the token.");
      }
      setResult({
        status: "ok",
        latencyMs: data.latencyMs ?? 0,
        tools: data.tools ?? 0,
      });
    } catch (error) {
      setResult({
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Could not reach the endpoint.",
      });
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="primary"
        size="sm"
        onClick={() => void test()}
        disabled={result.status === "testing"}
        className="self-start"
      >
        {result.status === "testing" ? "Testing…" : "Test connection"}
        <Icon name="bolt" className="size-3.5" />
      </Button>

      {result.status === "ok" ? (
        <div className="flex items-center gap-2 rounded-xl border border-sage/30 bg-sage-soft/40 px-3 py-2 text-[11px] text-sage">
          <Icon name="check" className="size-3.5" />
          200 OK · {result.latencyMs} ms · {result.tools} tools available
        </div>
      ) : null}

      {result.status === "error" ? (
        <div className="rounded-xl border border-rose-soft bg-rose-soft/50 px-3 py-2 text-[11px] text-rose-ink">
          {result.message}
        </div>
      ) : null}
    </div>
  );
}
