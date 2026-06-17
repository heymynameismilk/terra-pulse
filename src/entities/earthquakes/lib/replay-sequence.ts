import type { GeoEvent } from "@/shared/geo";
import { aftershocksOf } from "./aftershocks";

export function buildEarthquakeReplaySequence(main: GeoEvent, events: GeoEvent[]): GeoEvent[] {
  return [main, ...aftershocksOf(main, events)].sort((a, b) => a.time - b.time);
}
