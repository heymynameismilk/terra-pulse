import type { LegendBand, Rgb } from "./types";

const FALLBACK: LegendBand = { from: 0, color: [120, 130, 148], label: "—" };

export function bandForValue(value: number, legend: LegendBand[]): LegendBand {
  let chosen: LegendBand | undefined;
  for (const band of legend) {
    if (value >= band.from) chosen = band;
  }
  return chosen ?? legend[0] ?? FALLBACK;
}

export function colorForValue(value: number, legend: LegendBand[]): Rgb {
  return bandForValue(value, legend).color;
}

export function rgbCss(color: Rgb, alpha = 1): string {
  const [r, g, b] = color;
  return alpha === 1 ? `rgb(${r} ${g} ${b})` : `rgb(${r} ${g} ${b} / ${alpha})`;
}
