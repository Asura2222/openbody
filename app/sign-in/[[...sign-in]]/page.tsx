import { SignIn } from "@clerk/nextjs";
import Link from "next/link";

import { Logo } from "@/components/logo";

export const metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-cream px-4 py-10">
      <main className="flex w-full flex-col items-center gap-6">
      <Logo />
      <div className="w-full max-w-md">
        <SignIn
          appearance={{
            variables: {
              colorPrimary: "var(--color-rose)",
              colorBackground: "var(--color-surface)",
              borderRadius: "14px",
              fontFamily: "Instrument Sans, sans-serif",
            },
          }}
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/app"
        />
      </div>
      <p className="max-w-sm text-center text-[9.5px] leading-relaxed text-faint">
        Private beta. OpenBody is a wellness tool, not a medical device, and nothing
        it shows you is medical advice. By signing in you agree to our{" "}
        <Link href="/legal/terms" className="underline underline-offset-2 hover:text-mauve">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/legal/privacy" className="underline underline-offset-2 hover:text-mauve">
          Privacy Policy
        </Link>
        .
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
