import { getAllowedUser, isSameOrigin } from "@/lib/authz";
import { clearSnapshot } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(request: Request) {
  const user = await getAllowedUser().catch(() => null);
  if (!user) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  if (!isSameOrigin(request)) {
    return Response.json({ error: "cross_origin_blocked" }, { status: 403 });
  }

  await clearSnapshot();
  return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
