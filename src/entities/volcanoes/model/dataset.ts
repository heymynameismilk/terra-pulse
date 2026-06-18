import type { GeoDataset } from "@/shared/geo";
import { loadVolcanoArticle, loadVolcanoes } from "../api/wikidata";
import { ELEVATION_LEGEND, formatElevation } from "../lib/scale";
import { buildVolcanoStats } from "../lib/stats";

export const volcanoesDataset: GeoDataset = {
  id: "volcanoes",
  title: "Вулканы мира",
  subtitle: "Вулканы по данным Wikidata",
  accent: "#d2733a",
  value: {
    label: "elevation",
    min: 0,
    max: 7,
    step: 0.5,
    format: formatElevation,
    legend: ELEVATION_LEGEND,
  },
  realtime: false,
  temporal: false,
  layerGroups: [{ id: "plates", layerIds: ["tectonic-plates"] }],
  loadBackfill: loadVolcanoes,
  loadArticle: loadVolcanoArticle,
  buildStats: buildVolcanoStats,
  loadRenderer: () => import("../lib/render"),
};
