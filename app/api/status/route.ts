import { getCurrentUserId } from "@/lib/current-user";
import { readSnapshotForUser } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const snapshot = await readSnapshotForUser(userId);
  return Response.json(
    {
      lastSyncAt: snapshot.freshness.lastSyncAt,
      days: snapshot.daily.length,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
