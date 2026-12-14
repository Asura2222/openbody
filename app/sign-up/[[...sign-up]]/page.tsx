import Link from "next/link";

import { LegalSignUp } from "@/components/legal-gate";
import { Logo } from "@/components/logo";

export const metadata = {
  title: "Create your account",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-cream px-4 py-10">
      <main className="flex w-full flex-col items-center gap-6">
      <Logo />
      <div className="w-full max-w-md">
        <LegalSignUp />
      </div>
      <p className="max-w-sm text-center text-[9.5px] leading-relaxed text-faint">
        By creating an account you agree to our{" "}
        <Link href="/legal/terms" className="underline underline-offset-2 hover:text-mauve">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/legal/privacy" className="underline underline-offset-2 hover:text-mauve">
          Privacy Policy
        </Link>
        . OpenBody is not a medical device and does not provide medical advice.
      </p>
      <p className="text-[9px] text-faint">
        Made with love by{" "}
        <a href="/about" className="underline underline-offset-2 hover:text-mauve">
          James Win
        </a>
        <span className="mx-1.5">·</span>
        <a
          href="https://jameswin.capital"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-mauve"
        >
          jameswin.capital
        </a>
      </p>
      </main>
    </div>
  );
}
