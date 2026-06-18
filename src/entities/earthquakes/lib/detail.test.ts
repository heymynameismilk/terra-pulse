import type { GeoEvent } from "@/shared/geo";
import { describe, expect, it } from "vitest";
import { buildEarthquakeDetail } from "./detail";

function makeEvent(properties: Record<string, unknown>, label = "Somewhere"): GeoEvent {
  return { id: "x", coordinates: [0, 0], time: 1_000_000_000_000, value: 6, label, properties };
}

describe("buildEarthquakeDetail", () => {
  it("builds fields, badges and bearing from a full event", () => {
    const model = buildEarthquakeDetail(
      makeEvent(
        { depth: 10, magType: "mww", mmi: 5, felt: 100, alert: "red", tsunami: 1 },
        "120 km SSE of Town",
      ),
    );

    expect(model.bearing).toBe(157.5);
    expect(model.badges).toHaveLength(2);
    expect(model.badges?.[0]?.text).toContain("PAGER");
    expect(model.badges?.[1]?.tone).toBe("critical");
    expect(model.fields.some((f) => f.value === "Mww")).toBe(true);
    expect(model.fields.some((f) => f.value === "10 км")).toBe(true);
    expect(model.fields.some((f) => f.value.startsWith("MMI 5"))).toBe(true);
  });

  it("omits domain fields and badges when properties are bare", () => {
    const model = buildEarthquakeDetail(makeEvent({}));
    expect(model.bearing).toBeNull();
    expect(model.badges).toBeUndefined();
    // only the local-time field remains
    expect(model.fields).toHaveLength(1);
  });
});
