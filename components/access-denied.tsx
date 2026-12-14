"use client";

import { SignOutButton } from "@clerk/nextjs";

import { Card } from "@/components/ui/card";

export function AccessDenied({ email }: { email?: string | null }) {
  return (
    <div className="grid min-h-screen place-items-center bg-cream px-4 py-10">
      <Card className="w-full max-w-md p-6">
        <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-rose-ink">
          Private beta
        </div>
        <h1 className="mt-2 font-display text-[30px] leading-none tracking-[-0.035em]">
          This account is not on the list.
        </h1>
        <p className="mt-3 text-[12px] leading-relaxed text-mauve">
          OpenBody is invite-only while the data link is in beta. The signed-in
          account
          {email ? <span className="font-semibold text-plum"> ({email})</span> : null}{" "}
          is not on the allowlist. Sign out and use the invited account.
        </p>
        <div className="mt-4">
          <SignOutButton redirectUrl="/sign-in">
            <button
              type="button"
              className="rounded-full bg-plum px-4 py-2 text-[11px] font-semibold text-on-plum"
            >
              Sign out
            </button>
          </SignOutButton>
        </div>
      </Card>
    </div>
  );
}
