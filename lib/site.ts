export const SITE_NAME = "OpenBody";
export const SITE_TAGLINE = "Own your body’s data.";
export const SITE_PITCH = "Ask your AI about your body.";
export const SITE_DESCRIPTION =
  "Connect your wearable once. Ask ChatGPT or Claude about sleep, recovery, and training. Raw data stays on your Mac. Open source, no subscription.";

export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return `https://${vercel.replace(/\/+$/, "")}`;
  return "http://localhost:3000";
}
