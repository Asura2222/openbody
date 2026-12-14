import { joinWaitlist, waitlistStats } from "@/lib/waitlist";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const buckets = new Map<string, { count: number; resetAt: number }>();

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  return forwarded.split(",")[0]?.trim() || "unknown";
}

function rateLimited(request: Request): boolean {
  const now = Date.now();
  const key = clientKey(request);
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    if (buckets.size > 5_000) {
      for (const [entry, value] of buckets) {
        if (value.resetAt <= now) buckets.delete(entry);
      }
    }
    return false;
  }
  bucket.count += 1;
  return bucket.count > MAX_PER_WINDOW;
}

function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

export async function GET() {
  try {
    return json(await waitlistStats());
  } catch {
    return json({ error: "unavailable" }, 503);
  }
}

export async function POST(request: Request) {
  if (rateLimited(request)) {
    return json(
      { error: "rate_limited", message: "Too many attempts. Try again later." },
      429,
    );
  }

  const body = (await request.json().catch(() => null)) as
    | { email?: unknown; website?: unknown }
    | null;

  // Honeypot: a real person never fills this hidden field. Pretend success so
  // simple bots do not learn anything from the response.
  if (typeof body?.website === "string" && body.website.trim()) {
    try {
      return json({ ok: true, ...(await waitlistStats()) });
    } catch {
      return json({ ok: true, cap: 1000, count: 0, remaining: 1000, full: false });
    }
  }

  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (
    email.length < 5 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  ) {
    return json({ error: "invalid_email" }, 400);
  }

  try {
    return json(await joinWaitlist(email));
  } catch (error) {
    if (String(error).includes("invalid_email")) {
      return json({ error: "invalid_email" }, 400);
    }
    return json({ error: "unavailable" }, 503);
  }
}
