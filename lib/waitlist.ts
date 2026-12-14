import { ConvexHttpClient } from "convex/browser";

import { api } from "@/convex/_generated/api";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const client = convexUrl ? new ConvexHttpClient(convexUrl) : null;
const token = process.env.OPENBODY_READ_TOKEN ?? "";

export type WaitlistStats = {
  cap: number;
  count: number;
  remaining: number;
  full: boolean;
};

export async function waitlistStats(): Promise<WaitlistStats> {
  if (!client) throw new Error("convex_not_configured");
  return (await client.query(api.waitlist.stats, {})) as WaitlistStats;
}

export async function joinWaitlist(email: string) {
  if (!client) throw new Error("convex_not_configured");
  return (await client.mutation(api.waitlist.join, {
    token,
    email,
  })) as {
    ok: boolean;
    existing?: boolean;
    full?: boolean;
    cap: number;
    count: number;
    remaining: number;
  };
}
