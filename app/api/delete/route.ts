import { clearSnapshot } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE() {
  await clearSnapshot();
  return Response.json({ ok: true });
}
