import type { GeoEvent, ReplayContext } from "@/shared/geo";
import { colorForValue } from "@/shared/geo";
import type { Color, Layer } from "@deck.gl/core";
import { ScatterplotLayer } from "@deck.gl/layers";
import { aftershocksOf } from "./layers";
import { MAGNITUDE_LEGEND, radiusForMagnitude } from "./scale";

const NO_DEPTH_FIGHT = {
  depthCompare: "always",
  depthWriteEnabled: false,
} as const;

const ADDITIVE = {
  ...NO_DEPTH_FIGHT,
  blend: true,
  blendColorOperation: "add",
  blendColorSrcFactor: "src-alpha",
  blendColorDstFactor: "one",
  blendAlphaOperation: "add",
  blendAlphaSrcFactor: "src-alpha",
  blendAlphaDstFactor: "one",
} as const;

const TSUNAMI_COLOR = [70, 210, 230] as const;

const RIPPLE_BANDS = [
  { width: 2, alpha: 1 },
  { width: 6, alpha: 0.4 },
  { width: 13, alpha: 0.18 },
  { width: 24, alpha: 0.08 },
];

const TSUNAMI_BANDS = [
  { width: 2, alpha: 0.9 },
  { width: 9, alpha: 0.3 },
  { width: 20, alpha: 0.12 },
];

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

function rippleMaxMeters(value: number): number {
  return Math.min(700, 30 * 1.6 ** Math.max(0, value - 3)) * 1000;
}

function tsunamiMaxMeters(value: number): number {
  return Math.min(2500, 400 * 1.3 ** Math.max(0, value - 5)) * 1000;
}

function heatColor(value: number, phase: number): [number, number, number] {
  const [r, g, b] = colorForValue(value, MAGNITUDE_LEGEND);
  const t = Math.min(1, phase / 0.3);
  return [
    Math.round(255 + (r - 255) * t),
    Math.round(255 + (g - 255) * t),
    Math.round(255 + (b - 255) * t),
  ];
}

export function buildEarthquakeReplaySequence(main: GeoEvent, events: GeoEvent[]): GeoEvent[] {
  return [main, ...aftershocksOf(main, events)].sort((a, b) => a.time - b.time);
}

export function buildEarthquakeReplayLayers(
  sequence: GeoEvent[],
  main: GeoEvent,
  ctx: ReplayContext,
): Layer[] {
  const { playheadMs, rippleWindowMs, tsunamiWindowMs } = ctx;
  const born = sequence.filter((event) => event.time <= playheadMs);
  const ripples = born.filter((event) => playheadMs - event.time < rippleWindowMs);
  const tsunamis = born.filter(
    (event) => event.properties.tsunami === 1 && playheadMs - event.time < tsunamiWindowMs,
  );

  const tsunamiGlow = TSUNAMI_BANDS.map(
    (band, index) =>
      new ScatterplotLayer<GeoEvent>({
        id: `replay-tsunami-${index}`,
        data: tsunamis,
        radiusUnits: "meters",
        getPosition: (event) => event.coordinates,
        getRadius: (event) =>
          easeOutCubic((playheadMs - event.time) / tsunamiWindowMs) * tsunamiMaxMeters(event.value),
        filled: false,
        stroked: true,
        lineWidthUnits: "pixels",
        getLineWidth: band.width,
        getLineColor: (event): Color => {
          const phase = (playheadMs - event.time) / tsunamiWindowMs;
          return [...TSUNAMI_COLOR, Math.round(255 * band.alpha * (1 - phase))];
        },
        updateTriggers: { getRadius: playheadMs, getLineColor: playheadMs },
        parameters: ADDITIVE,
      }),
  );

  const rippleGlow = RIPPLE_BANDS.map(
    (band, index) =>
      new ScatterplotLayer<GeoEvent>({
        id: `replay-ripple-${index}`,
        data: ripples,
        radiusUnits: "meters",
        getPosition: (event) => event.coordinates,
        getRadius: (event) =>
          easeOutCubic((playheadMs - event.time) / rippleWindowMs) * rippleMaxMeters(event.value),
        filled: false,
        stroked: true,
        lineWidthUnits: "pixels",
        getLineWidth: band.width,
        getLineColor: (event): Color => {
          const phase = (playheadMs - event.time) / rippleWindowMs;
          return [...heatColor(event.value, phase), Math.round(255 * band.alpha * (1 - phase))];
        },
        updateTriggers: { getRadius: playheadMs, getLineColor: playheadMs },
        parameters: ADDITIVE,
      }),
  );

  const points = new ScatterplotLayer<GeoEvent>({
    id: "replay-points",
    data: born,
    radiusUnits: "pixels",
    radiusMinPixels: 2.5,
    radiusMaxPixels: 44,
    getPosition: (event) => event.coordinates,
    getRadius: (event) => radiusForMagnitude(event.value),
    getFillColor: (event): Color => {
      const [r, g, b] = colorForValue(event.value, MAGNITUDE_LEGEND);
      return [r, g, b, 235];
    },
    stroked: true,
    lineWidthUnits: "pixels",
    getLineWidth: 0.8,
    getLineColor: [9, 13, 22, 230],
    updateTriggers: { getFillColor: playheadMs },
    parameters: NO_DEPTH_FIGHT,
  });

  const highlight = new ScatterplotLayer<GeoEvent>({
    id: "replay-main",
    data: main.time <= playheadMs ? [main] : [],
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

  return [...tsunamiGlow, ...rippleGlow, points, highlight];
}
