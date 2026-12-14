import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const WAITLIST_CAP = 1000;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function normalize(email: string): string {
  return email.trim().toLowerCase();
}

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("waitlist").take(WAITLIST_CAP + 1);
    const count = Math.min(rows.length, WAITLIST_CAP);
    return {
      cap: WAITLIST_CAP,
      count,
      remaining: Math.max(0, WAITLIST_CAP - count),
      full: rows.length >= WAITLIST_CAP,
    };
  },
});

export const join = mutation({
  args: {
    token: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const expected = process.env.OPENBODY_READ_TOKEN;
    if (!expected || args.token !== expected) {
      throw new Error("unauthorized");
    }

    const email = normalize(args.email);
    if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
      throw new Error("invalid_email");
    }

    const rows = await ctx.db.query("waitlist").take(WAITLIST_CAP + 1);
    const count = Math.min(rows.length, WAITLIST_CAP);
    const remaining = Math.max(0, WAITLIST_CAP - count);

    const existing = await ctx.db
      .query("waitlist")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (existing) {
      return { ok: true, existing: true, cap: WAITLIST_CAP, count, remaining };
    }

    if (rows.length >= WAITLIST_CAP) {
      return { ok: false, full: true, cap: WAITLIST_CAP, count, remaining: 0 };
    }

    await ctx.db.insert("waitlist", {
      email,
      source: "landing",
      createdAt: Date.now(),
    });

    const nextCount = count + 1;
    return {
      ok: true,
      existing: false,
      cap: WAITLIST_CAP,
      count: nextCount,
      remaining: Math.max(0, WAITLIST_CAP - nextCount),
    };
  },
});

export const remove = mutation({
  args: {
    token: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const expected = process.env.OPENBODY_READ_TOKEN;
    if (!expected || args.token !== expected) {
      throw new Error("unauthorized");
    }
    const email = normalize(args.email);
    const existing = await ctx.db
      .query("waitlist")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (existing) await ctx.db.delete(existing._id);
    return { ok: true, removed: Boolean(existing) };
  },
});
