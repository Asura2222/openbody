import { getAllowedUser } from "@/lib/authz";
import { readSnapshot } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getAllowedUser().catch(() => null);
  if (!user) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const snapshot = await readSnapshot();
  return Response.json(
    {
      lastSyncAt: snapshot.freshness.lastSyncAt,
      days: snapshot.daily.length,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
