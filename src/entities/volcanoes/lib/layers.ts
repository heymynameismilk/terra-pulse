import type { GeoEvent, LayerContext } from "@/shared/geo";
import { colorForValue } from "@/shared/geo";
import type { Color, Layer, PickingInfo } from "@deck.gl/core";
import { ScatterplotLayer } from "@deck.gl/layers";
import { ELEVATION_LEGEND, radiusForElevation } from "./scale";

const NO_DEPTH_FIGHT = {
  depthCompare: "always",
  depthWriteEnabled: false,
} as const;

function fillFor(event: GeoEvent): Color {
  const [r, g, b] = colorForValue(event.value, ELEVATION_LEGEND);
  return [r, g, b, 225];
}

export function buildVolcanoLayers(events: GeoEvent[], ctx: LayerContext): Layer[] {
  const main = ctx.selectedId ? events.find((event) => event.id === ctx.selectedId) : undefined;

  const points = new ScatterplotLayer<GeoEvent>({
    id: "volcano-points",
    data: events,
    pickable: true,
    radiusUnits: "pixels",
    radiusMinPixels: 2.5,
    radiusMaxPixels: 38,
    getPosition: (event) => event.coordinates,
    getRadius: (event) => radiusForElevation(event.value),
    getFillColor: fillFor,
    stroked: true,
    lineWidthUnits: "pixels",
    getLineWidth: 0.8,
    getLineColor: [12, 10, 9, 220],
    parameters: NO_DEPTH_FIGHT,
    onHover: (info: PickingInfo<GeoEvent>) => ctx.onHover(info.object ?? null),
    onClick: (info: PickingInfo<GeoEvent>) => {
      if (info.object) ctx.onSelect(info.object);
    },
  });

  const highlight = new ScatterplotLayer<GeoEvent>({
    id: "volcano-selected",
    data: main ? [main] : [],
    radiusUnits: "pixels",
    getPosition: (event) => event.coordinates,
    getRadius: (event) => radiusForElevation(event.value) + 2,
    filled: false,
    stroked: true,
    lineWidthUnits: "pixels",
    getLineWidth: 2.5,
    getLineColor: [255, 255, 255, 255],
    parameters: NO_DEPTH_FIGHT,
  });

  return [points, highlight];
}
