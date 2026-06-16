import { fetchJson } from "@/shared/api";
import { ENDPOINTS } from "@/shared/config";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import type { Place } from "../model/types";

const GeocodeResult = z.object({
  id: z.number(),
  name: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  country: z.string().optional(),
  admin1: z.string().optional(),
  timezone: z.string().optional(),
  population: z.number().optional(),
});

const GeocodeResponse = z.object({
  results: z.array(GeocodeResult).optional(),
});

function toPlace(result: z.infer<typeof GeocodeResult>): Place {
  return {
    id: result.id,
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    country: result.country,
    admin1: result.admin1,
    timezone: result.timezone,
    population: result.population,
  };
}

export async function geocodeSearch(query: string, signal?: AbortSignal): Promise<Place[]> {
  const normalized = query.trim();
  if (normalized.length < 2) return [];

  const url = `${ENDPOINTS.geocoding}?name=${encodeURIComponent(
    normalized,
  )}&count=6&language=ru&format=json`;

  const data = await fetchJson(url, GeocodeResponse, { signal });
  return (data.results ?? []).map(toPlace);
}

export function placeSearchQuery(query: string) {
  return queryOptions({
    queryKey: ["place-search", query.trim()],
    queryFn: ({ signal }) => geocodeSearch(query, signal),
    enabled: query.trim().length >= 2,
    staleTime: 5 * 60_000,
  });
}
