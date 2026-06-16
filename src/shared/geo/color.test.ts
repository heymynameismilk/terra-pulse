import { describe, expect, it } from "vitest";
import { bandForValue, rgbCss } from "./color";
import type { LegendBand } from "./types";

const legend: LegendBand[] = [
  { from: 0, color: [10, 10, 10], label: "low" },
  { from: 5, color: [200, 100, 50], label: "high" },
];

describe("bandForValue", () => {
  it("picks the highest band whose threshold is met", () => {
    expect(bandForValue(6, legend).label).toBe("high");
    expect(bandForValue(4.9, legend).label).toBe("low");
  });

  it("falls back to the first band below all thresholds", () => {
    expect(bandForValue(-1, legend).label).toBe("low");
  });
});

describe("rgbCss", () => {
  it("renders an opaque color", () => {
    expect(rgbCss([200, 100, 50])).toBe("rgb(200 100 50)");
  });

  it("renders an alpha color", () => {
    expect(rgbCss([200, 100, 50], 0.5)).toBe("rgb(200 100 50 / 0.5)");
  });
});
