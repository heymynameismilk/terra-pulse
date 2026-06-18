import type { LegendBand } from "@/shared/geo";

// value = elevation in km.
export const ELEVATION_LEGEND: LegendBand[] = [
  { from: 0, color: [120, 124, 130], label: "—" },
  { from: 1, color: [150, 132, 110], label: "1k" },
  { from: 2, color: [178, 130, 90], label: "2k" },
  { from: 3, color: [205, 135, 75], label: "3k" },
  { from: 4, color: [222, 110, 70], label: "4k" },
  { from: 5, color: [218, 80, 70], label: "5k" },
  { from: 6, color: [198, 55, 75], label: "6k" },
];

export function radiusForElevation(value: number): number {
  return 3.5 + Math.max(0, value) * 1.5;
}

export function formatElevation(value: number): string {
  return value > 0 ? `${Math.round(value * 1000)} м` : "—";
}
