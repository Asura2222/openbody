/**
 * Direct route-handler smoke test for the OpenBody MCP server.
 *
 * Run with: pnpm tsx scripts/test-mcp.ts
 *
 * It invokes the exported POST handler directly (no dev server needed) with
 * initialize, notifications/initialized, tools/list, tools/call and auth checks.
 */
import assert from "node:assert/strict";

import { GET as routeGet, POST as routePost } from "../app/api/mcp/route";

const ENDPOINT = "http://localhost:3000/api/mcp";
const TOKEN = process.env.OPENBODY_DEV_TOKEN ?? "openbody_sk_dev";
const PROTOCOL_VERSION = "2025-06-18";

interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: number | string | null;
  result?: any;
  error?: { code: number; message: string };
}

let nextId = 1;
let passed = 0;

function pass(label: string): void {
  passed += 1;
  console.log(`  ok  ${label}`);
}

async function post(
  body: unknown,
  options: { token?: string | null } = {},
): Promise<{ status: number; headers: Headers; json: JsonRpcResponse | null }> {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
  };
  const token = options.token === undefined ? TOKEN : options.token;
  if (token !== null) {
    headers.authorization = `Bearer ${token}`;
  }

  const request = new Request(ENDPOINT, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const response = await routePost(request);
  const text = await response.text();

  let json: JsonRpcResponse | null = null;
  if (text.length > 0) {
    try {
      json = JSON.parse(text) as JsonRpcResponse;
    } catch {
      throw new Error(`Expected JSON response, got: ${text.slice(0, 200)}`);
    }
  }

  return { status: response.status, headers: response.headers, json };
}

async function rpc(method: string, params?: unknown): Promise<{ status: number; json: JsonRpcResponse | null }> {
  const id = nextId++;
  const response = await post({ jsonrpc: "2.0", id, method, params: params ?? {} });
  assert.equal(response.status, 200, `${method} HTTP status`);
  assert.ok(response.json, `${method} returned a body`);
  assert.equal(response.json.jsonrpc, "2.0");
  assert.equal(response.json.id, id);
  assert.equal(response.json.error, undefined, `${method} error: ${JSON.stringify(response.json.error)}`);
  return response;
}

async function callTool(name: string, args: Record<string, unknown>): Promise<Record<string, any>> {
  const response = await post({
    jsonrpc: "2.0",
    id: nextId++,
    method: "tools/call",
    params: { name, arguments: args },
  });
  assert.equal(response.status, 200, `${name} HTTP status`);
  const result = response.json?.result;
  assert.ok(result, `${name} returned a result`);
  assert.notEqual(result.isError, true, `${name} returned isError`);
  assert.ok(Array.isArray(result.content), `${name} content array`);
  assert.equal(result.content[0]?.type, "text", `${name} text content`);
  assert.equal(typeof result.content[0]?.text, "string", `${name} text body`);
  assert.ok(result.structuredContent, `${name} structuredContent`);

  const textPayload = JSON.parse(result.content[0].text);
  assert.deepEqual(textPayload, result.structuredContent, `${name} text and structuredContent match`);

  return result.structuredContent;
}

async function main(): Promise<void> {
  console.log("OpenBody MCP direct route test\n");

  // 1. Auth
  const missingAuth = await post(
    { jsonrpc: "2.0", id: 1, method: "initialize", params: {} },
    { token: null },
  );
  assert.equal(missingAuth.status, 401, "missing token is rejected");
  assert.equal(missingAuth.headers.get("www-authenticate"), "Bearer");
  pass("missing token -> 401 + WWW-Authenticate: Bearer");

  const badAuth = await post(
    { jsonrpc: "2.0", id: 2, method: "initialize", params: {} },
    { token: "wrong-token" },
  );
  assert.equal(badAuth.status, 401, "wrong token is rejected");
  pass("wrong token -> 401");

  // 2. Initialize
  const init = await post({
    jsonrpc: "2.0",
    id: nextId++,
    method: "initialize",
    params: {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: { name: "openbody-mcp-test", version: "0.1.0" },
    },
  });
  assert.equal(init.status, 200);
  assert.ok(init.json?.result, "initialize result");
  assert.equal(init.json.result.serverInfo.name, "openbody");
  assert.equal(typeof init.json.result.instructions, "string");
  assert.match(init.json.result.instructions, /read-only/i);
  assert.match(init.json.result.instructions, /diagnos/i);
  assert.match(init.json.result.instructions, /OpenBody/);
  assert.ok(init.json.result.capabilities?.tools, "tools capability advertised");
  pass(`initialize -> serverInfo "openbody", protocol ${init.json.result.protocolVersion}`);

  // 3. Initialized notification
  const initialized = await post({ jsonrpc: "2.0", method: "notifications/initialized" });
  assert.equal(initialized.status, 202, "initialized notification accepted");
  pass("notifications/initialized -> 202");

  // 4. tools/list
  const list = await rpc("tools/list");
  const tools = list.json?.result?.tools;
  assert.ok(Array.isArray(tools), "tools list");
  const names = tools.map((tool: any) => tool.name).sort();
  assert.deepEqual(names, [
    "get_data_freshness",
    "get_health_snapshot",
    "get_metric_series",
    "get_sleep_summary",
    "get_workout_summary",
  ]);
  for (const tool of tools) {
    assert.equal(typeof tool.description, "string");
    assert.ok(tool.inputSchema, `${tool.name} inputSchema`);
    assert.ok(tool.outputSchema, `${tool.name} outputSchema`);
    assert.equal(tool.annotations?.readOnlyHint, true, `${tool.name} readOnlyHint`);
  }
  pass(`tools/list -> 5 read-only tools (${names.join(", ")})`);

  // 5. tools/call: snapshot
  const snapshot = await callTool("get_health_snapshot", { days: 7 });
  assert.equal(snapshot.source, "openbody");
  assert.equal(typeof snapshot.timezone, "string");
  assert.ok(snapshot.freshness, "freshness included");
  assert.ok(Array.isArray(snapshot.daily));
  assert.ok(snapshot.daily.length <= 7, "snapshot respects days");
  assert.ok(snapshot.daily.length > 0, "snapshot has rows");
  assert.ok(snapshot.daily.every((row: any) => typeof row.day === "string"));
  pass(`get_health_snapshot({days:7}) -> ${snapshot.daily.length} daily rows`);

  const oversized = await callTool("get_health_snapshot", { days: 120 });
  assert.ok(oversized.daily.length <= 400, "snapshot bounded to 400 rows");
  pass(`get_health_snapshot({days:120}) -> ${oversized.daily.length} rows (bounded)`);

  // 6. tools/call: metric series
  const series = await callTool("get_metric_series", { metric: "hrv", days: 30, limit: 10 });
  assert.equal(series.metric, "hrv");
  assert.ok(Array.isArray(series.points));
  assert.ok(series.points.length > 0 && series.points.length <= 10);
  for (const point of series.points) {
    assert.match(point.day, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(typeof point.value, "number");
  }
  pass(`get_metric_series({metric:"hrv",limit:10}) -> ${series.points.length} points`);

  const ranged = await callTool("get_metric_series", {
    metric: "steps",
    from_day: "2000-01-01",
    to_day: "2999-12-31",
    limit: 2000,
  });
  assert.equal(ranged.metric, "steps");
  assert.ok(ranged.points.length <= 2000);
  pass(`get_metric_series date range -> ${ranged.points.length} points`);

  // 7. tools/call: sleep
  const sleep = await callTool("get_sleep_summary", {});
  assert.equal(sleep.source, "openbody");
  assert.ok(Array.isArray(sleep.sessions));
  assert.equal(typeof sleep.aggregate.totalMinutes, "number");
  assert.equal(sleep.aggregate.sessions, sleep.sessions.length);
  pass(
    `get_sleep_summary() -> ${sleep.sessions.length} sessions, ${sleep.aggregate.totalMinutes} min total, ` +
      `${sleep.aggregate.avgEfficiency ?? "n/a"}% avg efficiency`,
  );

  // 8. tools/call: workouts
  const workouts = await callTool("get_workout_summary", { days: 90 });
  assert.equal(workouts.source, "openbody");
  assert.ok(Array.isArray(workouts.workouts));
  assert.equal(workouts.aggregate.count, workouts.workouts.length);
  assert.equal(typeof workouts.aggregate.totalMinutes, "number");
  assert.equal(typeof workouts.aggregate.totalKcal, "number");
  pass(
    `get_workout_summary() -> ${workouts.workouts.length} workouts, ` +
      `${workouts.aggregate.totalMinutes} min, ${workouts.aggregate.totalKcal} kcal`,
  );

  // 9. tools/call: freshness
  const freshness = await callTool("get_data_freshness", {});
  assert.equal(freshness.source, "openbody");
  assert.equal(typeof freshness.timezone, "string");
  assert.ok(freshness.freshness);
  assert.equal(typeof freshness.freshness.stale, "boolean");
  pass(`get_data_freshness() -> stale=${freshness.freshness.stale}`);

  // 10. Invalid arguments produce a tool error (SDK wraps handler/validation errors)
  const invalid = await post({
    jsonrpc: "2.0",
    id: nextId++,
    method: "tools/call",
    params: { name: "get_metric_series", arguments: { metric: "bogus" } },
  });
  assert.equal(invalid.status, 200);
  assert.ok(invalid.json?.result, "invalid metric returns a tool result");
  assert.equal(invalid.json.result.isError, true);
  assert.match(invalid.json.result.content[0]?.text ?? "", /Invalid arguments/i);
  pass("invalid metric -> isError tool result");

  // 11. Unsupported method
  const getRequest = new Request(ENDPOINT, {
    method: "GET",
    headers: { authorization: `Bearer ${TOKEN}` },
  });
  const getResponse = await routeGet(getRequest);
  assert.equal(getResponse.status, 405);
  assert.equal(getResponse.headers.get("allow"), "POST");
  pass("GET -> 405 (stateless, POST only)");

  console.log(`\nAll ${passed} checks passed.`);
}

main().catch((error) => {
  console.error("\nFAILED:", error);
  process.exitCode = 1;
});
