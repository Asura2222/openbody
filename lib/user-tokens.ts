import { createHmac, timingSafeEqual } from "node:crypto";

import { tokenMatches } from "./token-match";

export const OWNER_USER_ID = "james";

const SYNC_PREFIX = "openbody_sync_";
const MCP_PREFIX = "openbody_sk_";

function secret(): string {
  return process.env.OPENBODY_TOKEN_SECRET ?? "";
}

function signature(purpose: "sync" | "mcp", userId: string): string {
  const key = secret();
  if (!key) throw new Error("OPENBODY_TOKEN_SECRET is not configured.");
  return createHmac("sha256", key)
    .update(`${purpose}:${userId}`)
    .digest("base64url")
    .slice(0, 32);
}

function makeToken(prefix: string, purpose: "sync" | "mcp", userId: string): string {
  const encoded = Buffer.from(userId, "utf8").toString("base64url");
  return `${prefix}${encoded}.${signature(purpose, userId)}`;
}

export function syncTokenFor(userId: string): string {
  return makeToken(SYNC_PREFIX, "sync", userId);
}

export function mcpTokenFor(userId: string): string {
  return makeToken(MCP_PREFIX, "mcp", userId);
}

function verifyToken(
  prefix: string,
  purpose: "sync" | "mcp",
  token: string,
): string | null {
  if (!token.startsWith(prefix) || !secret()) return null;
  const rest = token.slice(prefix.length);
  const dot = rest.indexOf(".");
  if (dot <= 0 || dot !== rest.lastIndexOf(".")) return null;
  const encoded = rest.slice(0, dot);
  const provided = rest.slice(dot + 1);
  let userId: string;
  try {
    userId = Buffer.from(encoded, "base64url").toString("utf8");
  } catch {
    return null;
  }
  if (!userId || userId.length > 120) return null;
  const expected = signature(purpose, userId);
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return userId;
}

export function resolveSyncToken(token: string): string | null {
  if (tokenMatches(token, process.env.OPENBODY_SYNC_TOKEN ?? "")) {
    return OWNER_USER_ID;
  }
  return verifyToken(SYNC_PREFIX, "sync", token);
}

export function resolveMcpToken(token: string): string | null {
  if (tokenMatches(token, process.env.OPENBODY_DEV_TOKEN ?? "")) {
    return OWNER_USER_ID;
  }
  return verifyToken(MCP_PREFIX, "mcp", token);
}

export function ownerEmails(): string[] {
  const configured =
    process.env.OPENBODY_OWNER_EMAILS ??
    process.env.OPENBODY_ALLOWED_EMAILS ??
    "";
  return configured
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

/** Keeps the existing single-user data attached to the owner's account. */
export function resolveUserIdForClerk(user: {
  id: string;
  primaryEmailAddress?: { emailAddress?: string | null } | null;
}): string {
  const email = user.primaryEmailAddress?.emailAddress?.toLowerCase();
  if (email && ownerEmails().includes(email)) return OWNER_USER_ID;
  return user.id;
}
