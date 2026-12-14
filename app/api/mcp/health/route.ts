import { readSnapshot } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const expected = process.env.BOOP_DEV_TOKEN ?? "boop_sk_dev";
  const header = request.headers.get("authorization") ?? "";
  const token = header.replace(/^Bearer\s+/i, "").trim();

  if (!token || token !== expected) {
    return Response.json(
      { ok: false, error: "unauthorized" },
      { status: 401, headers: { "WWW-Authenticate": "Bearer" } },
    );
  }

  const started = performance.now();
  const snapshot = await readSnapshot();
  return Response.json({
    ok: true,
    tools: 5,
    latencyMs: Math.round(performance.now() - started),
    lastSyncAt: snapshot.freshness.lastSyncAt,
    days: snapshot.daily.length,
  });
}
