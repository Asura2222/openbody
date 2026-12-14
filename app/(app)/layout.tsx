import { AppShell } from "@/components/app-shell";
import { readSnapshot } from "@/lib/store";
import { relativeTime } from "@/lib/time";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const snapshot = await readSnapshot();
  return (
    <AppShell lastSyncLabel={relativeTime(snapshot.freshness.lastSyncAt)}>
      {children}
    </AppShell>
  );
}
