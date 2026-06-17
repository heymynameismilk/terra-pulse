import type { GeoEvent } from "@/shared/geo";
import { haversineKm } from "@/shared/geo";

const AFTERSHOCK_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;
const AFTERSHOCK_MIN_MAIN = 4.5;

export function zoneRadiusKm(magnitude: number): number {
  return Math.min(600, 25 * 1.9 ** (magnitude - AFTERSHOCK_MIN_MAIN));
}

export function aftershocksOf(main: GeoEvent, events: GeoEvent[]): GeoEvent[] {
  const radius = zoneRadiusKm(main.value);
  return events.filter(
    (event) =>
      event.id !== main.id &&
      event.value < main.value &&
      event.time >= main.time &&
      event.time <= main.time + AFTERSHOCK_WINDOW_MS &&
      haversineKm(main.coordinates, event.coordinates) <= radius,
  );
}
