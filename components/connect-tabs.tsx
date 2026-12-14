"use client";

import { useState } from "react";

import { CodeBlock } from "@/components/affect/code-block";
import { Icon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";

type ClientID = "chatgpt" | "claude" | "cursor" | "code";

const tabs: Array<{
  id: ClientID;
  label: string;
  language: string;
  filename: string;
  steps: string[];
  code: (endpoint: string, token: string) => string;
}> = [
  {
    id: "chatgpt",
    label: "ChatGPT",
    language: "text",
    filename: "ChatGPT",
    steps: [
      "Open Settings → Apps & Connectors → Create. Developer mode is required.",
      "Paste the MCP endpoint. Choose Token authentication and paste the personal token.",
      "Save, then ask: “How did I sleep?”",
    ],
    code: (endpoint, token) => `Connector URL
${endpoint}

Authentication
Token → ${token}`,
  },
  {
    id: "claude",
    label: "Claude",
    language: "text",
    filename: "Claude",
    steps: [
      "Open Customize → Connectors → Add custom connector.",
      "Paste the MCP endpoint and choose API key. Paste the personal token.",
      "Enable the connector in a chat, then ask: “Should I train hard today?”",
    ],
    code: (endpoint, token) => `Name
OpenBody

Remote MCP server URL
${endpoint}

API key
${token}`,
  },
  {
    id: "cursor",
    label: "Cursor",
    language: "json",
    filename: "mcp.json",
    steps: [
      "Open Cursor Settings → MCP → Add new global MCP server.",
      "Paste this config, then reload Cursor.",
    ],
    code: (endpoint, token) => `{
  "mcpServers": {
    "openbody": {
      "url": "${endpoint}",
      "headers": {
        "Authorization": "Bearer ${token}"
      }
    }
  }
}`,
  },
  {
    id: "code",
    label: "Claude Code",
    language: "bash",
    filename: "Terminal",
    steps: [
      "Run this in your terminal.",
      "Start a new Claude Code session and ask about your sleep.",
    ],
    code: (endpoint, token) => `claude mcp add --transport http openbody \\
  ${endpoint} \\
  --header "Authorization: Bearer ${token}"`,
  },
];

export function ConnectTabs({
  endpoint,
  token,
}: {
  endpoint: string;
  token: string;
}) {
  const [active, setActive] = useState<ClientID>("chatgpt");
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

  return (
    <div>
      <div className="flex gap-1 overflow-auto border-b border-line pb-2.5 scrollbar-none">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            className={
              tab.id === active
                ? "rounded-lg bg-plum px-2.5 py-1.5 text-[12px] font-semibold text-on-plum"
                : "rounded-lg px-2.5 py-1.5 text-[12px] font-semibold text-mauve hover:bg-surface-2 hover:text-plum"
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      <ol className="mt-3.5 flex flex-col gap-3">
        {current.steps.map((step, index) => (
          <li key={step} className="flex gap-2.5 text-[12px] leading-relaxed text-mauve">
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-surface-2 font-mono text-[9px] text-plum">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      <div className="mt-3.5">
        <CodeBlock
          code={current.code(endpoint, token)}
          language={current.language}
          filename={current.filename}
          wrap
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <Badge tone="sage">
          <Icon name="lock" className="size-3" /> Read-only
        </Badge>
        <Badge>Personal</Badge>
        <span className="text-[9.5px] text-faint">
          Nothing can be written back.
        </span>
      </div>
    </div>
  );
}
