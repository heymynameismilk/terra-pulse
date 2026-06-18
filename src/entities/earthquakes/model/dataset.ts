import type { GeoDataset } from "@/shared/geo";
import { loadEarthquakes } from "../api/backfill";
import { subscribeEarthquakes } from "../api/seismic-portal";
import { loadShakeMap } from "../api/shakemap";
import { buildEarthquakeReplaySequence } from "../lib/replay-sequence";
import { MAGNITUDE_LEGEND, formatMagnitude, magnitudeClass } from "../lib/scale";
import { buildEarthquakeStats } from "../lib/stats";

export const earthquakesDataset: GeoDataset = {
  id: "earthquakes",
  title: "Сейсмическая активность",
  subtitle: "Землетрясения M2.5+ за последние 24 часа",
  accent: "#4c8dff",
  valueLabel: "magnitude",
  formatValue: formatMagnitude,
  classifyValue: magnitudeClass,
  legend: MAGNITUDE_LEGEND,
  realtime: true,
  loadBackfill: loadEarthquakes,
  subscribe: subscribeEarthquakes,
  buildStats: buildEarthquakeStats,
  loadSelection: loadShakeMap,
  buildReplaySequence: buildEarthquakeReplaySequence,
  loadRenderer: () => import("../lib/render"),
};
