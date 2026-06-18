import type { GeoEvent } from "./types";

export function depthOf(event: GeoEvent): number | null {
  return typeof event.properties.depth === "number" ? event.properties.depth : null;
}

export function numberProp(event: GeoEvent, key: string): number | null {
  const value = event.properties[key];
  return typeof value === "number" ? value : null;
}

export function stringProp(event: GeoEvent, key: string): string | null {
  const value = event.properties[key];
  return typeof value === "string" ? value : null;
}
