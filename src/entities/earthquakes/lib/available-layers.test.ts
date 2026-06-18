import type { GeoEvent } from "@/shared/geo";
import { describe, expect, it } from "vitest";
import { resolveEarthquakeLayers } from "./available-layers";

const now = 1_000_000_000_000;

function quake(value: number, ageMs: number): GeoEvent {
  return { id: "q", coordinates: [0, 0], time: now - ageMs, value, label: "", properties: {} };
}

describe("resolveEarthquakeLayers", () => {
  it("always offers the plates layer", () => {
    expect(resolveEarthquakeLayers({ events: [], now, selection: null })).toEqual(["plates"]);
  });

  it("offers shakemap when the selection has contours", () => {
    const ids = resolveEarthquakeLayers({ events: [], now, selection: { features: [{}] } });
    expect(ids).toContain("shakemap");
  });

  it("offers shockwave for a fresh M3.5+ quake but not for old or weak ones", () => {
    expect(resolveEarthquakeLayers({ events: [quake(4, 1000)], now, selection: null })).toContain(
      "shockwave",
    );
    expect(
      resolveEarthquakeLayers({ events: [quake(2, 1000)], now, selection: null }),
    ).not.toContain("shockwave");
    expect(
      resolveEarthquakeLayers({ events: [quake(4, 10 * 60_000)], now, selection: null }),
    ).not.toContain("shockwave");
  });
});
