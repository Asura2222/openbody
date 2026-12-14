"use client";

import { useState } from "react";

import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";

export function CopyInstall() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText("pnpm helper install");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button variant="primary" size="md" onClick={() => void copy()}>
      {copied ? "Command copied" : "Copy helper command"}
      <Icon name={copied ? "check" : "copy"} className="size-4" />
    </Button>
  );
}
