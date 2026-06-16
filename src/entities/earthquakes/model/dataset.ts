import type { GeoDataset } from "@/shared/geo";
import { loadEarthquakes } from "../api/backfill";
import { subscribeEarthquakes } from "../api/seismic-portal";
import { loadShakeMap } from "../api/shakemap";
import { buildEarthquakeLayers } from "../lib/layers";
import { buildEarthquakeReplayLayers, buildEarthquakeReplaySequence } from "../lib/replay-layers";
import { MAGNITUDE_LEGEND, formatMagnitude, magnitudeClass } from "../lib/scale";
import { buildShakeMapLayers } from "../lib/shakemap-layers";
import { buildEarthquakeStats } from "../lib/stats";

export const earthquakesDataset: GeoDataset = {
  id: "earthquakes",
  title: "Сейсмическая активность",
  subtitle: "Землетрясения M2.5+ за последние 24 часа",
  accent: "#4c8dff",
  valueLabel: "Магнитуда",
  formatValue: formatMagnitude,
  classifyValue: magnitudeClass,
  legend: MAGNITUDE_LEGEND,
  realtime: true,
  loadBackfill: loadEarthquakes,
  subscribe: subscribeEarthquakes,
  buildLayers: buildEarthquakeLayers,
  buildStats: buildEarthquakeStats,
  loadSelection: loadShakeMap,
  buildSelectionLayers: buildShakeMapLayers,
  buildReplaySequence: buildEarthquakeReplaySequence,
  buildReplayLayers: buildEarthquakeReplayLayers,
};
