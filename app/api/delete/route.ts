import { isSameOrigin } from "@/lib/authz";
import { getCurrentUserId } from "@/lib/current-user";
import { clearSnapshot } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  if (!isSameOrigin(request)) {
    return Response.json({ error: "cross_origin_blocked" }, { status: 403 });
  }

  await clearSnapshot(userId);
  return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
