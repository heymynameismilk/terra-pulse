import type { GeoDataset } from "@/shared/geo";
import { loadEarthquakes } from "../api/backfill";
import { subscribeEarthquakes } from "../api/seismic-portal";
import { loadShakeMap } from "../api/shakemap";
import { resolveEarthquakeLayers } from "../lib/available-layers";
import { buildEarthquakeDetail } from "../lib/detail";
import { LAYER_GROUPS } from "../lib/layer-groups";
import { buildEarthquakeReplaySequence } from "../lib/replay-sequence";
import { MAGNITUDE_LEGEND, formatMagnitude, magnitudeClass } from "../lib/scale";
import { buildEarthquakeStats } from "../lib/stats";

export const earthquakesDataset: GeoDataset = {
  id: "earthquakes",
  title: "Сейсмическая активность",
  subtitle: "Землетрясения M2.5+ за последние 24 часа",
  accent: "#4c8dff",
  value: {
    label: "magnitude",
    min: 0,
    max: 7,
    step: 0.5,
    format: formatMagnitude,
    classify: magnitudeClass,
    legend: MAGNITUDE_LEGEND,
  },
  timeline: { realtime: true },
  layerGroups: LAYER_GROUPS,
  resolveLayers: resolveEarthquakeLayers,
  loadBackfill: loadEarthquakes,
  subscribe: subscribeEarthquakes,
  buildStats: buildEarthquakeStats,
  buildDetail: buildEarthquakeDetail,
  loadSelection: loadShakeMap,
  buildReplaySequence: buildEarthquakeReplaySequence,
  loadRenderer: () => import("../lib/render"),
};
