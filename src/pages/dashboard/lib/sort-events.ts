import type { GeoEvent, LonLat } from "@/shared/geo";
import { haversineKm } from "@/shared/geo";
import type { SortMode } from "@/shared/router";

export function sortEvents(events: GeoEvent[], sort: SortMode, origin: LonLat | null): GeoEvent[] {
  const copy = [...events];
  if (sort === "strongest") return copy.sort((a, b) => b.value - a.value);
  if (sort === "nearest" && origin) {
    return copy.sort(
      (a, b) => haversineKm(origin, a.coordinates) - haversineKm(origin, b.coordinates),
    );
  }
  return copy.sort((a, b) => b.time - a.time);
}
