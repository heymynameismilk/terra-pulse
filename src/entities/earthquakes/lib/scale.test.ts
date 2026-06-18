import { describe, expect, it } from "vitest";
import { formatMagnitude, magnitudeClass, radiusForMagnitude } from "./scale";

describe("radiusForMagnitude", () => {
  it("grows with magnitude", () => {
    expect(radiusForMagnitude(6)).toBeGreaterThan(radiusForMagnitude(3));
  });

  it("clamps negative magnitudes to the base radius", () => {
    expect(radiusForMagnitude(-5)).toBe(radiusForMagnitude(0));
  });
});

describe("formatMagnitude", () => {
  it("formats with one decimal", () => {
    expect(formatMagnitude(5)).toBe("M 5.0");
  });
});

describe("magnitudeClass", () => {
  it("maps magnitude to a localized class (default ru)", () => {
    expect(magnitudeClass(1)).toBe("микро");
    expect(magnitudeClass(6.5)).toBe("сильное");
  });
});
