/**
 * Remote MCP smoke test against the deployed OpenBody endpoint.
 *
 * Run with:
 *   set -a; source .env.local; set +a; pnpm tsx scripts/test-mcp-remote.ts
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const url = process.env.OPENBODY_MCP_URL;
const token = process.env.OPENBODY_DEV_TOKEN;

if (!url || !token) {
  throw new Error("OPENBODY_MCP_URL and OPENBODY_DEV_TOKEN are required.");
}

const transport = new StreamableHTTPClientTransport(new URL(url), {
  requestInit: {
    headers: {
      authorization: `Bearer ${token}`,
    },
  },
});

const client = new Client({
  name: "openbody-remote-check",
  version: "0.1.0",
});

await client.connect(transport);
const tools = await client.listTools();
console.log("tools:", tools.tools.map((tool) => tool.name).join(", "));

const result = await client.callTool({
  name: "get_health_snapshot",
  arguments: { days: 7 },
});
const content = Array.isArray(result.content) ? result.content : [];
const text = content.find(
  (item): item is { type: "text"; text: string } =>
    typeof item === "object" && item !== null && item.type === "text",
)?.text;
const snapshot = JSON.parse(text ?? "{}") as {
  daily?: Array<{ day: string }>;
  timezone?: string;
};

console.log(
  "snapshot:",
  snapshot.daily?.length ?? 0,
  "rows · last",
  snapshot.daily?.at(-1)?.day ?? "none",
  "· timezone",
  snapshot.timezone ?? "unknown",
);

await client.close();
