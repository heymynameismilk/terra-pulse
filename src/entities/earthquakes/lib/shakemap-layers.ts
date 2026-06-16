import type { Color, Layer } from "@deck.gl/core";
import { GeoJsonLayer } from "@deck.gl/layers";
import type { ShakeContours } from "../api/shakemap";

interface ContourFeature {
  properties: { value: number; color?: string };
}

const MIN_CONTOUR_MMI = 4;

const NO_DEPTH_FIGHT = {
  depthCompare: "always",
  depthWriteEnabled: false,
} as const;

function hexToRgb(hex: string): [number, number, number] {
  const raw = hex.replace("#", "");
  const full =
    raw.length === 3
      ? raw
          .split("")
          .map((c) => c + c)
          .join("")
      : raw;
  const int = Number.parseInt(full, 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

export function buildShakeMapLayers(selection: unknown): Layer[] {
  const contours = selection as ShakeContours | null;
  if (!contours) return [];

  const features = contours.features.filter(
    (feature) => feature.properties.value >= MIN_CONTOUR_MMI,
  );
  if (features.length === 0) return [];

  return [
    new GeoJsonLayer({
      id: "eq-shakemap",
      data: features as never,
      stroked: true,
      filled: false,
      lineWidthUnits: "pixels",
      lineWidthMinPixels: 1,
      getLineWidth: 1.5,
      getLineColor: (feature: ContourFeature): Color => {
        const color = feature.properties.color;
        if (!color) return [200, 210, 225, 150];
        const [r, g, b] = hexToRgb(color);
        return [r, g, b, 205];
      },
      parameters: NO_DEPTH_FIGHT,
    }),
  ];
}
