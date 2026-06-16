import { describe, expect, it } from "vitest";
import { formatCoords, formatDistance, formatRelative } from "./format";

describe("formatDistance", () => {
  it("uses meters below a kilometer", () => {
    expect(formatDistance(0.5)).toBe("500 м");
  });

  it("uses one decimal below 100 km", () => {
    expect(formatDistance(4.25)).toBe("4.3 км");
  });

  it("rounds to whole kilometers above 100", () => {
    expect(formatDistance(150.6)).toBe("151 км");
  });
});

describe("formatCoords", () => {
  it("formats hemispheres", () => {
    expect(formatCoords(50.45, 30.52)).toBe("50.4500° N, 30.5200° E");
    expect(formatCoords(-33.86, -70.66)).toBe("33.8600° S, 70.6600° W");
  });
});

describe("formatRelative", () => {
  const now = 1_000_000_000_000;

  it("labels very recent events", () => {
    expect(formatRelative(now - 5_000, now)).toBe("только что");
  });

  it("labels minutes", () => {
    expect(formatRelative(now - 5 * 60_000, now)).toBe("5 мин назад");
  });

  it("labels hours", () => {
    expect(formatRelative(now - 3 * 3_600_000, now)).toBe("3 ч назад");
  });
});
