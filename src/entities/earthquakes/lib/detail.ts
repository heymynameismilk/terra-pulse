import type { DetailField, DetailModel, GeoEvent } from "@/shared/geo";
import { depthOf, numberProp, stringProp } from "@/shared/geo";
import { dict, useLocale } from "@/shared/i18n";
import { formatLocal } from "@/shared/lib";
import { magTypeInfo } from "./mag-types";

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

const ALERT_TONE: Record<string, "warning" | "critical" | undefined> = {
  green: undefined,
  yellow: "warning",
  orange: "critical",
  red: "critical",
};

export function bearingFromLabel(label: string): number | null {
  const match = label.match(/\b([NSEW]{1,3})\s+of\b/);
  if (!match?.[1]) return null;
  return COMPASS[match[1]] ?? null;
}

function mmiKey(mmi: number): string {
  return MMI_LEVELS.find((level) => mmi < level.max)?.key ?? "";
}

export function buildEarthquakeDetail(event: GeoEvent): DetailModel {
  const t = dict(useLocale.getState().locale);
  const depth = depthOf(event);
  const magType = stringProp(event, "magType");
  const magInfo = magType ? magTypeInfo(magType) : undefined;
  const mmi = numberProp(event, "mmi");
  const felt = numberProp(event, "felt");
  const alertKey = stringProp(event, "alert");
  const tsunami = event.properties.tsunami === 1;
  const types = t.mag.types as Record<string, string>;
  const mmiLabels = t.mmi as Record<string, string>;
  const pager = t.pager as Record<string, string>;

  const fields: DetailField[] = [];
  if (depth !== null)
    fields.push({ label: t.detail.depth, value: `${depth.toFixed(0)} ${t.detail.km}` });
  if (magType)
    fields.push({
      label: t.detail.magType,
      value: magInfo?.label ?? magType,
      hint: types[magType.toLowerCase()] ?? `${t.detail.magTypeCode}: ${magType}`,
    });
  if (mmi !== null)
    fields.push({
      label: t.detail.intensity,
      value: `MMI ${mmi.toFixed(0)} · ${mmiLabels[mmiKey(mmi)]}`,
      hint: t.detail.intensityHint,
    });
  if (felt !== null)
    fields.push({ label: t.detail.felt, value: String(felt), hint: t.detail.feltHint });
  fields.push({ label: t.detail.localTime, value: formatLocal(event.time) });

  const badges: DetailModel["badges"] = [];
  if (alertKey && pager[alertKey])
    badges.push({ text: `PAGER · ${pager[alertKey]}`, tone: ALERT_TONE[alertKey] });
  if (tsunami) badges.push({ text: t.detail.tsunami, tone: "critical" });

  return {
    fields,
    badges: badges.length ? badges : undefined,
    bearing: bearingFromLabel(event.label),
  };
}
