import { describe, expect, it } from "vitest";
import { formatElevation, radiusForElevation } from "./scale";

describe("formatElevation", () => {
  it("renders km value as whole metres", () => {
    expect(formatElevation(5.137)).toBe("5137 м");
  });

  it("renders a dash for missing elevation", () => {
    expect(formatElevation(0)).toBe("—");
  });
});

describe("radiusForElevation", () => {
  it("grows with elevation and clamps negatives", () => {
    expect(radiusForElevation(5)).toBeGreaterThan(radiusForElevation(1));
    expect(radiusForElevation(-3)).toBe(radiusForElevation(0));
  });
});
