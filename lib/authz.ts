import { timingSafeEqual } from "node:crypto";

import { auth, currentUser } from "@clerk/nextjs/server";

/** Constant-time bearer comparison for the server-only tokens. */
export function tokenMatches(given: string, expected: string): boolean {
  if (!given || !expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function isAllowedEmail(email: string | null | undefined): boolean {
  const configured = process.env.OPENBODY_ALLOWED_EMAILS;
  if (!configured) return true;
  const allowed = configured
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  if (allowed.length === 0) return true;
  return Boolean(email && allowed.includes(email.toLowerCase()));
}

/**
 * Returns the signed-in Clerk user only when their primary email is on the
 * private-beta allowlist. Route handlers use this so an API call cannot reach
 * health data just because a Clerk session exists.
 */
export async function getAllowedUser() {
  if (
    process.env.NODE_ENV !== "production" &&
    process.env.OPENBODY_DEV_UNLOCK === "1"
  ) {
    return { id: "dev-local" };
  }
  try {
    const { userId } = await auth();
    if (!userId) return null;
    const user = await currentUser();
    if (!user) return null;
    const email = user.primaryEmailAddress?.emailAddress;
    if (!isAllowedEmail(email)) return null;
    return user;
  } catch {
    return null;
  }
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}
