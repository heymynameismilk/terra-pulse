import type { GeoEvent, LayerContext } from "@/shared/geo";
import { buildPointLayers } from "@/shared/render";
import type { Layer } from "@deck.gl/core";
import { ELEVATION_LEGEND, radiusForElevation } from "./scale";

export function buildVolcanoLayers(events: GeoEvent[], ctx: LayerContext): Layer[] {
  return buildPointLayers(events, ctx, {
    idPrefix: "volcano",
    legend: ELEVATION_LEGEND,
    radius: radiusForElevation,
    radiusMaxPixels: 38,
    fillAlpha: 225,
    strokeColor: [12, 10, 9, 220],
  });
}
