"use client";

import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";

import { Icon } from "@/components/icons";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";

export const LEGAL_VERSION = "2026-12-13";
export const LEGAL_ACCEPTANCE_KEY = "openbody-legal-acceptance";

type StoredAcceptance = {
  version: string;
  acceptedAt: string;
  checks: string[];
};

export function readAcceptance(): StoredAcceptance | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LEGAL_ACCEPTANCE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredAcceptance>;
    if (
      parsed.version !== LEGAL_VERSION ||
      typeof parsed.acceptedAt !== "string" ||
      !Array.isArray(parsed.checks)
    ) {
      return null;
    }
    return {
      version: parsed.version,
      acceptedAt: parsed.acceptedAt,
      checks: parsed.checks.filter(
        (check): check is string => typeof check === "string",
      ),
    };
  } catch {
    return null;
  }
}

export function saveAcceptance(checks: string[]): void {
  const value: StoredAcceptance = {
    version: LEGAL_VERSION,
    acceptedAt: new Date().toISOString(),
    checks,
  };
  window.localStorage.setItem(LEGAL_ACCEPTANCE_KEY, JSON.stringify(value));
}

const clerkAppearance = {
  variables: {
    colorPrimary: "var(--color-rose)",
    colorBackground: "var(--color-surface)",
    borderRadius: "14px",
    fontFamily: "Instrument Sans, sans-serif",
  },
};

function ConsentRow({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-2/60 p-3 text-[11.5px] leading-relaxed text-mauve transition hover:border-line-strong">
      <span
        className={cn(
          "mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-[5px] border transition",
          checked
            ? "border-rose bg-rose text-on-rose"
            : "border-line-strong bg-surface text-transparent",
        )}
        aria-hidden="true"
      >
        {checked ? <Icon name="check" className="size-3" /> : null}
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="sr-only"
      />
      <span>{children}</span>
    </label>
  );
}

export function LegalSignUp() {
  const [ageAndTerms, setAgeAndTerms] = useState(false);
  const [health, setHealth] = useState(false);
  const [ready, setReady] = useState(false);

  const accept = () => {
    if (!ageAndTerms || !health) return;
    saveAcceptance(["age-18", "terms-and-privacy", "not-medical-advice"]);
    setReady(true);
  };

  if (ready) {
    return (
      <SignUp
        appearance={clerkAppearance}
        signInUrl="/sign-in"
        fallbackRedirectUrl="/app"
      />
    );
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-rose-soft text-rose-ink">
          <Icon name="shield" className="size-4" />
        </span>
        <div>
          <h1 className="font-display text-[24px] leading-none tracking-[-0.03em]">
            Before you create your account
          </h1>
          <p className="mt-1.5 text-[11px] leading-relaxed text-mauve">
            Private beta. Two boxes, then the sign-up form.
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-surface-2/50 p-3.5 text-[10.5px] leading-relaxed text-mauve">
        <p>
          <strong className="font-semibold text-plum">OpenBody is not a medical device.</strong>{" "}
          It does not diagnose, treat, or monitor any condition. Scores and AI
          summaries are wellness information only — not medical advice. In an
          emergency, call your local emergency number.
        </p>
        <p className="mt-2">
          Wearable data can be wrong or incomplete. Talk to a qualified
          clinician about anything that matters. Do not use OpenBody as a clinical
          record or a HIPAA system.
        </p>
      </div>

      <div className="mt-3 flex flex-col gap-2">
        <ConsentRow checked={ageAndTerms} onChange={setAgeAndTerms}>
          I am 18 or older, and I agree to the{" "}
          <Link
            href="/legal/terms"
            target="_blank"
            className="font-semibold text-rose-ink underline decoration-rose/40 underline-offset-2"
          >
            Terms of use
          </Link>{" "}
          and{" "}
          <Link
            href="/legal/privacy"
            target="_blank"
            className="font-semibold text-rose-ink underline decoration-rose/40 underline-offset-2"
          >
            Privacy Policy
          </Link>
          .
        </ConsentRow>
        <ConsentRow checked={health} onChange={setHealth}>
          I understand that OpenBody is a wellness tool, not a medical device, and
          that nothing it shows me is medical advice. I use it at my own risk.
        </ConsentRow>
      </div>

      <button
        type="button"
        onClick={accept}
        disabled={!ageAndTerms || !health}
        className={buttonClass({
          variant: "primary",
          size: "md",
          className: "mt-4 w-full",
        })}
      >
        Continue to sign up
        <Icon name="right" className="size-3.5" />
      </button>

      <p className="mt-3 text-center text-[9.5px] leading-relaxed text-faint">
        Your acceptance is stored on this device as a beta record. You can
        review or update it in Settings.
      </p>

      <p className="mt-4 border-t border-line pt-3 text-center text-[10px] text-mauve">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-rose-ink">
          Sign in
        </Link>
      </p>
    </Card>
  );
}
