export function relativeTime(iso: string | null): string {
  if (!iso) return "Not synced yet";
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "Not synced yet";
  const diff = Date.now() - time;
  if (diff < 60_000) return "Just now";
  if (diff < 3_600_000) return `${Math.max(1, Math.round(diff / 60_000))}m ago`;
  if (diff < 86_400_000) return `${Math.round(diff / 3_600_000)}h ago`;
  return `${Math.round(diff / 86_400_000)}d ago`;
}
