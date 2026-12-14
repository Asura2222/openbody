"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Icon } from "@/components/icons";
import {
  LEGAL_VERSION,
  readAcceptance,
  saveAcceptance,
} from "@/components/legal-gate";
import { cn } from "@/lib/cn";

export function LegalAcknowledgement() {
  const [acceptedAt, setAcceptedAt] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const stored = readAcceptance();
    setAcceptedAt(stored?.acceptedAt ?? null);
    setChecked(Boolean(stored));
  }, []);

  const record = () => {
    if (!checked) return;
    saveAcceptance(["age-18", "terms-and-privacy", "not-medical-advice"]);
    setAcceptedAt(new Date().toISOString());
  };

  return (
    <div className="mt-3">
      <div className="rounded-2xl border border-line bg-surface-2/60 p-3.5 text-[10.5px] leading-relaxed text-mauve">
        <p>
          <strong className="font-semibold text-plum">OpenBody is not a medical device.</strong>{" "}
          It does not diagnose, treat, or monitor a condition. Scores, trends,
          and AI summaries are wellness information, not medical advice. In an
          emergency, call your local emergency number.
        </p>
        <p className="mt-2">
          Wearable readings can be wrong or incomplete. Do not use OpenBody as a
          clinical record or a HIPAA system.
        </p>
      </div>

      {acceptedAt ? (
        <div className="mt-2 flex items-start gap-2 rounded-xl border border-sage/25 bg-sage-soft/60 p-3 text-[10.5px] leading-relaxed text-plum">
          <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-sage text-on-plum">
            <Icon name="check" className="size-2.5" />
          </span>
          <span>
            Acknowledged on this device{" "}
            <strong className="font-semibold">
              {new Date(acceptedAt).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </strong>{" "}
            · version {LEGAL_VERSION}. Read the{" "}
            <Link
              href="/legal/terms"
              target="_blank"
              className="font-semibold text-rose-ink underline decoration-rose/40 underline-offset-2"
            >
              Terms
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
          </span>
        </div>
      ) : (
        <div className="mt-2 rounded-xl border border-line p-3">
          <label className="flex cursor-pointer items-start gap-2.5 text-[10.5px] leading-relaxed text-mauve">
            <span
              className={cn(
                "mt-0.5 grid size-[17px] shrink-0 place-items-center rounded-[5px] border transition",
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
              onChange={(event) => setChecked(event.target.checked)}
              className="sr-only"
            />
            <span>
              I am 18 or older, I agree to the Terms and Privacy Policy, and I
              understand OpenBody does not provide medical advice.
            </span>
          </label>
          <button
            type="button"
            onClick={record}
            disabled={!checked}
            className="mt-2.5 rounded-full bg-plum px-3.5 py-1.5 text-[10.5px] font-semibold text-on-plum transition disabled:opacity-40"
          >
            Record acknowledgement
          </button>
        </div>
      )}
    </div>
  );
}
