import type { GeoEvent } from "@/shared/geo";

export const ALERT_STYLE: Record<string, { className: string; label: string }> = {
  green: { className: "bg-emerald-600 text-white", label: "зелёный" },
  yellow: { className: "bg-amber-500 text-slate-950", label: "жёлтый" },
  orange: { className: "bg-orange-600 text-white", label: "оранжевый" },
  red: { className: "bg-red-700 text-white", label: "красный" },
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

const MMI_LEVELS: Array<{ max: number; text: string }> = [
  { max: 2, text: "не ощущается" },
  { max: 4, text: "слабое" },
  { max: 5, text: "лёгкое" },
  { max: 6, text: "умеренное" },
  { max: 7, text: "сильное" },
  { max: 8, text: "очень сильное" },
  { max: 9, text: "разрушительное" },
  { max: Number.POSITIVE_INFINITY, text: "катастрофическое" },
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
  return MMI_LEVELS.find((level) => mmi < level.max)?.text ?? "—";
}
