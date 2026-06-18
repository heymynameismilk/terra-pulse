import type { GeoDataset } from "@/shared/geo";
import { loadVolcanoArticle, loadVolcanoes } from "../api/wikidata";
import { ELEVATION_LEGEND, formatElevation } from "../lib/scale";
import { buildVolcanoStats } from "../lib/stats";

export const volcanoesDataset: GeoDataset = {
  id: "volcanoes",
  title: "Вулканы мира",
  subtitle: "Вулканы по данным Wikidata",
  accent: "#d2733a",
  valueLabel: "elevation",
  formatValue: formatElevation,
  legend: ELEVATION_LEGEND,
  realtime: false,
  temporal: false,
  loadBackfill: loadVolcanoes,
  loadArticle: loadVolcanoArticle,
  buildStats: buildVolcanoStats,
  loadRenderer: () => import("../lib/render"),
};
