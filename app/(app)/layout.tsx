import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { getCurrentUserId } from "@/lib/current-user";
import { readSnapshotForUser } from "@/lib/store";
import { relativeTime } from "@/lib/time";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/sign-in");

  const snapshot = await readSnapshotForUser(userId);
  return (
    <AppShell lastSyncLabel={relativeTime(snapshot.freshness.lastSyncAt)}>
      {children}
    </AppShell>
  );
}
