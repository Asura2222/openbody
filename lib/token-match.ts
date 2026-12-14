import { timingSafeEqual } from "node:crypto";

/** Constant-time bearer comparison for server-only tokens. */
export function tokenMatches(given: string, expected: string): boolean {
  if (!given || !expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
