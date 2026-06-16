import { LIVE_ANIM_WINDOW_MS } from "@/shared/config";
import type { GeoEvent, LayerContext } from "@/shared/geo";
import { colorForValue, haversineKm } from "@/shared/geo";
import type { Color, Layer, PickingInfo } from "@deck.gl/core";
import { ScatterplotLayer } from "@deck.gl/layers";
import { MAGNITUDE_LEGEND, radiusForMagnitude } from "./scale";

const NO_DEPTH_FIGHT = {
  depthCompare: "always",
  depthWriteEnabled: false,
} as const;

const AFTERSHOCK_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;
const AFTERSHOCK_MIN_MAIN = 4.5;
const WAVE_SPEED_M_S = 6000;

function fillFor(event: GeoEvent): Color {
  const [r, g, b] = colorForValue(event.value, MAGNITUDE_LEGEND);
  return [r, g, b, 220];
}

export function zoneRadiusKm(magnitude: number): number {
  return Math.min(600, 25 * 1.9 ** (magnitude - AFTERSHOCK_MIN_MAIN));
}

export function aftershocksOf(main: GeoEvent, events: GeoEvent[]): GeoEvent[] {
  const radius = zoneRadiusKm(main.value);
  return events.filter(
    (event) =>
      event.id !== main.id &&
      event.value < main.value &&
      event.time >= main.time &&
      event.time <= main.time + AFTERSHOCK_WINDOW_MS &&
      haversineKm(main.coordinates, event.coordinates) <= radius,
  );
}

export function buildEarthquakeLayers(events: GeoEvent[], ctx: LayerContext): Layer[] {
  const fresh = events.filter((event) => ctx.now - event.time < ctx.freshWindowMs);
  const main = ctx.selectedId ? events.find((event) => event.id === ctx.selectedId) : undefined;
  const waves = events.filter((event) => {
    const age = ctx.now - event.time;
    return age >= 0 && age < LIVE_ANIM_WINDOW_MS && event.value >= 3.5;
  });

  const shockwave = new ScatterplotLayer<GeoEvent>({
    id: "eq-shockwave",
    data: waves,
    radiusUnits: "meters",
    getPosition: (event) => event.coordinates,
    getRadius: (event) => ((ctx.now - event.time) / 1000) * WAVE_SPEED_M_S,
    filled: false,
    stroked: true,
    lineWidthUnits: "pixels",
    getLineWidth: 2,
    getLineColor: (event) => {
      const [r, g, b] = colorForValue(event.value, MAGNITUDE_LEGEND);
      const fade = 1 - (ctx.now - event.time) / LIVE_ANIM_WINDOW_MS;
      return [r, g, b, Math.round(200 * Math.max(0, fade))];
    },
    updateTriggers: { getRadius: ctx.now, getLineColor: ctx.now },
    parameters: NO_DEPTH_FIGHT,
  });

  const points = new ScatterplotLayer<GeoEvent>({
    id: "eq-points",
    data: events,
    pickable: true,
    radiusUnits: "pixels",
    radiusMinPixels: 2.5,
    radiusMaxPixels: 44,
    getPosition: (event) => event.coordinates,
    getRadius: (event) => radiusForMagnitude(event.value),
    getFillColor: fillFor,
    stroked: true,
    lineWidthUnits: "pixels",
    getLineWidth: 0.8,
    getLineColor: [9, 13, 22, 220],
    parameters: NO_DEPTH_FIGHT,
    onHover: (info: PickingInfo<GeoEvent>) => ctx.onHover(info.object ?? null),
    onClick: (info: PickingInfo<GeoEvent>) => {
      if (info.object) ctx.onSelect(info.object);
    },
  });

  const freshRing = new ScatterplotLayer<GeoEvent>({
    id: "eq-fresh",
    data: fresh,
    radiusUnits: "pixels",
    getPosition: (event) => event.coordinates,
    getRadius: (event) => radiusForMagnitude(event.value) + 6,
    filled: false,
    stroked: true,
    lineWidthUnits: "pixels",
    getLineWidth: 1.4,
    getLineColor: [76, 141, 255, 210],
    parameters: NO_DEPTH_FIGHT,
  });

  const highlight = new ScatterplotLayer<GeoEvent>({
    id: "eq-selected",
    data: main ? [main] : [],
    radiusUnits: "pixels",
    getPosition: (event) => event.coordinates,
    getRadius: (event) => radiusForMagnitude(event.value),
    filled: false,
    stroked: true,
    lineWidthUnits: "pixels",
    getLineWidth: 2.5,
    getLineColor: [255, 255, 255, 255],
    parameters: NO_DEPTH_FIGHT,
  });

  return [shockwave, points, freshRing, highlight];
}
