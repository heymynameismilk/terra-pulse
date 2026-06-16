import type { LegendBand } from "@/shared/geo";

export const MAGNITUDE_LEGEND: LegendBand[] = [
  { from: 0, color: [90, 120, 165], label: "< 2" },
  { from: 2, color: [70, 160, 205], label: "2" },
  { from: 3, color: [95, 190, 175], label: "3" },
  { from: 4, color: [225, 200, 90], label: "4" },
  { from: 5, color: [240, 150, 60], label: "5" },
  { from: 6, color: [228, 95, 65], label: "6" },
  { from: 7, color: [205, 55, 70], label: "7" },
  { from: 8, color: [150, 45, 95], label: "8" },
];

const MAGNITUDE_CLASSES: Array<{ max: number; text: string }> = [
  { max: 2, text: "микро" },
  { max: 4, text: "слабое" },
  { max: 5, text: "лёгкое" },
  { max: 6, text: "умеренное" },
  { max: 7, text: "сильное" },
  { max: 8, text: "крупное" },
  { max: Number.POSITIVE_INFINITY, text: "великое" },
];

export function radiusForMagnitude(magnitude: number): number {
  return 2.5 + Math.max(0, magnitude) ** 1.55;
}

export function formatMagnitude(magnitude: number): string {
  return `M ${magnitude.toFixed(1)}`;
}

export function magnitudeClass(magnitude: number): string {
  return MAGNITUDE_CLASSES.find((item) => magnitude < item.max)?.text ?? "—";
}
