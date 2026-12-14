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
  return new Response(JSON.stringify(snapshot, null, 2), {
    headers: {
      "content-type": "application/json",
      "content-disposition": 'attachment; filename="openbody-export.json"',
      "cache-control": "no-store",
    },
  });
}
