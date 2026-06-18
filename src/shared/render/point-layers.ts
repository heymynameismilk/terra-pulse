import { colorForValue } from "@/shared/geo";
import type { GeoEvent, LayerContext, LegendBand } from "@/shared/geo";
import type { Color, Layer, PickingInfo } from "@deck.gl/core";
import { ScatterplotLayer } from "@deck.gl/layers";

const NO_DEPTH_FIGHT = {
  depthCompare: "always",
  depthWriteEnabled: false,
} as const;

export interface PointLayerOptions {
  idPrefix: string;
  legend: LegendBand[];
  radius: (value: number) => number;
  radiusMaxPixels?: number;
  fillAlpha?: number;
  strokeColor?: Color;
}

// Shared base for any point dataset: a pickable scatter of events plus a white
// ring on the selected one. Domains add their own extras around it.
export function buildPointLayers(
  events: GeoEvent[],
  ctx: LayerContext,
  options: PointLayerOptions,
): [Layer, Layer] {
  const {
    idPrefix,
    legend,
    radius,
    radiusMaxPixels = 40,
    fillAlpha = 220,
    strokeColor = [12, 12, 16, 220],
  } = options;
  const main = ctx.selectedId ? events.find((event) => event.id === ctx.selectedId) : undefined;

  const points = new ScatterplotLayer<GeoEvent>({
    id: `${idPrefix}-points`,
    data: events,
    pickable: true,
    radiusUnits: "pixels",
    radiusMinPixels: 2.5,
    radiusMaxPixels,
    getPosition: (event) => event.coordinates,
    getRadius: (event) => radius(event.value),
    getFillColor: (event) => {
      const [r, g, b] = colorForValue(event.value, legend);
      return [r, g, b, fillAlpha];
    },
    stroked: true,
    lineWidthUnits: "pixels",
    getLineWidth: 0.8,
    getLineColor: strokeColor,
    parameters: NO_DEPTH_FIGHT,
    onHover: (info: PickingInfo<GeoEvent>) => ctx.onHover(info.object ?? null),
    onClick: (info: PickingInfo<GeoEvent>) => {
      if (info.object) ctx.onSelect(info.object);
    },
  });

  const highlight = new ScatterplotLayer<GeoEvent>({
    id: `${idPrefix}-selected`,
    data: main ? [main] : [],
    radiusUnits: "pixels",
    getPosition: (event) => event.coordinates,
    getRadius: (event) => radius(event.value) + 2,
    filled: false,
    stroked: true,
    lineWidthUnits: "pixels",
    getLineWidth: 2.5,
    getLineColor: [255, 255, 255, 255],
    parameters: NO_DEPTH_FIGHT,
  });

  return [points, highlight];
}
