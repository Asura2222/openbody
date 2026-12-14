import { readSnapshotForUser } from "@/lib/store";
import { resolveMcpToken } from "@/lib/user-tokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const token = header.replace(/^Bearer\s+/i, "").trim();
  const userId = resolveMcpToken(token);

  if (!userId) {
    return Response.json(
      { ok: false, error: "unauthorized" },
      {
        status: 401,
        headers: { "WWW-Authenticate": "Bearer", "cache-control": "no-store" },
      },
    );
  }

  const started = performance.now();
  const snapshot = await readSnapshotForUser(userId);
  return Response.json(
    {
      ok: true,
      tools: 5,
      latencyMs: Math.round(performance.now() - started),
      lastSyncAt: snapshot.freshness.lastSyncAt,
      days: snapshot.daily.length,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
