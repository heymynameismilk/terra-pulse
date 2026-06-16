import { describe, expect, it } from "vitest";
import { haversineKm } from "./math";

describe("haversineKm", () => {
  it("is zero for identical points", () => {
    expect(haversineKm([30, 50], [30, 50])).toBe(0);
  });

  it("approximates one degree of latitude as ~111 km", () => {
    expect(haversineKm([0, 0], [0, 1])).toBeCloseTo(111.19, 1);
  });

  it("is symmetric", () => {
    const a = haversineKm([37.6, 55.75], [2.35, 48.85]);
    const b = haversineKm([2.35, 48.85], [37.6, 55.75]);
    expect(a).toBeCloseTo(b, 6);
  });
});
