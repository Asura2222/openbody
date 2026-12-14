import { readSnapshot } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await readSnapshot();
  return Response.json({
    lastSyncAt: snapshot.freshness.lastSyncAt,
    days: snapshot.daily.length,
  });
}
