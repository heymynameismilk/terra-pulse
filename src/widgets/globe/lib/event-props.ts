import type { GeoEvent } from "@/shared/geo";

// Labels live in i18n (Dict.pager, keyed by alert level).
export const ALERT_STYLE: Record<string, { className: string }> = {
  green: { className: "bg-emerald-600 text-white" },
  yellow: { className: "bg-amber-500 text-slate-950" },
  orange: { className: "bg-orange-600 text-white" },
  red: { className: "bg-red-700 text-white" },
};

const COMPASS: Record<string, number> = {
  N: 0,
  NNE: 22.5,
  NE: 45,
  ENE: 67.5,
  E: 90,
  ESE: 112.5,
  SE: 135,
  SSE: 157.5,
  S: 180,
  SSW: 202.5,
  SW: 225,
  WSW: 247.5,
  W: 270,
  WNW: 292.5,
  NW: 315,
  NNW: 337.5,
};

// Returns an i18n key (see Dict.mmi), not display text.
const MMI_LEVELS: Array<{ max: number; key: string }> = [
  { max: 2, key: "notFelt" },
  { max: 4, key: "weak" },
  { max: 5, key: "light" },
  { max: 6, key: "moderate" },
  { max: 7, key: "strong" },
  { max: 8, key: "veryStrong" },
  { max: 9, key: "destructive" },
  { max: Number.POSITIVE_INFINITY, key: "catastrophic" },
];

export function depthOf(event: GeoEvent): number | null {
  return typeof event.properties.depth === "number" ? event.properties.depth : null;
}

export function numberProp(event: GeoEvent, key: string): number | null {
  const value = event.properties[key];
  return typeof value === "number" ? value : null;
}

export function stringProp(event: GeoEvent, key: string): string | null {
  const value = event.properties[key];
  return typeof value === "string" ? value : null;
}

export function bearingFromLabel(label: string): number | null {
  const match = label.match(/\b([NSEW]{1,3})\s+of\b/);
  if (!match?.[1]) return null;
  return COMPASS[match[1]] ?? null;
}

export function mmiDescriptor(mmi: number): string {
  return MMI_LEVELS.find((level) => mmi < level.max)?.key ?? "";
}
