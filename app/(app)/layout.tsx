import { currentUser } from "@clerk/nextjs/server";

import { AccessDenied } from "@/components/access-denied";
import { AppShell } from "@/components/app-shell";
import { isAllowedEmail } from "@/lib/authz";
import { readSnapshot } from "@/lib/store";
import { relativeTime } from "@/lib/time";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await currentUser().catch(() => null);
  const email = user?.primaryEmailAddress?.emailAddress;
  const devUnlock =
    process.env.NODE_ENV !== "production" &&
    process.env.OPENBODY_DEV_UNLOCK === "1";
  if (!devUnlock && (!user || !isAllowedEmail(email))) {
    return <AccessDenied email={email} />;
  }

  const snapshot = await readSnapshot();
  return (
    <AppShell lastSyncLabel={relativeTime(snapshot.freshness.lastSyncAt)}>
      {children}
    </AppShell>
  );
}
