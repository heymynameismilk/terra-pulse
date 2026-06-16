const DAY_MS = 24 * 60 * 60 * 1000;

export function floorMagnitude(spanMs: number): number {
  const days = spanMs / DAY_MS;
  if (days > 365) return 5;
  if (days > 30) return 4.5;
  if (days > 7) return 4;
  return 2.5;
}

export function summaryFeed(spanMs: number): string {
  const days = spanMs / DAY_MS;
  if (days <= 1.05) return "2.5_day";
  if (days <= 7.05) return "2.5_week";
  return "4.5_month";
}
