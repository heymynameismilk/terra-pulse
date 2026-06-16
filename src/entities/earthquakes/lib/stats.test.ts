import type { GeoEvent, LonLat } from "@/shared/geo";
import { describe, expect, it } from "vitest";
import { buildEarthquakeStats } from "./stats";

const DAY_MS = 24 * 60 * 60 * 1000;

function makeEvent(value: number, ageMs: number): GeoEvent {
  return {
    id: `${value}-${ageMs}`,
    coordinates: [0, 0],
    time: Date.now() - ageMs,
    value,
    label: "Test region",
    properties: {},
  };
}

function ctx(origin: LonLat | null = null) {
  return { origin, sinceMs: Date.now() - DAY_MS, untilMs: Date.now() };
}

describe("buildEarthquakeStats", () => {
  const events = [makeEvent(2.6, 60_000), makeEvent(4.8, 120_000), makeEvent(6.1, 30_000)];

  it("reports the total activity count", () => {
    const activity = buildEarthquakeStats(events, ctx()).find((panel) => panel.id === "activity");
    expect(activity?.value).toBe("3");
  });

  it("reports the strongest event", () => {
    const strongest = buildEarthquakeStats(events, ctx()).find((panel) => panel.id === "strongest");
    expect(strongest?.value).toBe("M 6.1");
    expect(strongest?.tone).toBe("critical");
  });

  it("adds a nearest panel only when an origin is given", () => {
    expect(buildEarthquakeStats(events, ctx()).some((panel) => panel.id === "nearest")).toBe(false);
    expect(
      buildEarthquakeStats(events, ctx([10, 10])).some((panel) => panel.id === "nearest"),
    ).toBe(true);
  });
});
