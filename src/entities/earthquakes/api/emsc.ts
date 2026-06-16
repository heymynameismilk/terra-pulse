import { fetchJson } from "@/shared/api";
import { ENDPOINTS } from "@/shared/config";
import type { BackfillParams, GeoEvent } from "@/shared/geo";
import { z } from "zod";
import { floorMagnitude } from "../lib/source-range";

const EmscFeature = z.object({
  id: z.string(),
  geometry: z.object({ coordinates: z.array(z.number()) }),
  properties: z.object({
    mag: z.number().nullable(),
    time: z.string(),
    depth: z.number().nullish(),
    flynn_region: z.string().nullish(),
    magtype: z.string().nullish(),
    lat: z.number().nullish(),
    lon: z.number().nullish(),
  }),
});

const EmscFeed = z.object({
  features: z.array(EmscFeature),
});

function fromFeature(feature: z.infer<typeof EmscFeature>): GeoEvent | null {
  const props = feature.properties;
  const [gLon, gLat] = feature.geometry.coordinates;
  const lon = props.lon ?? gLon;
  const lat = props.lat ?? gLat;
  if (props.mag === null || lon === undefined || lat === undefined) return null;

  return {
    id: feature.id,
    coordinates: [lon, lat],
    time: Date.parse(props.time),
    value: props.mag,
    label: props.flynn_region ?? "Неизвестный регион",
    properties: {
      depth: props.depth ?? null,
      magType: props.magtype ?? null,
      source: "emsc",
    },
  };
}

export async function loadEmscEarthquakes({
  signal,
  sinceMs,
  untilMs,
}: BackfillParams): Promise<GeoEvent[]> {
  const url = new URL(ENDPOINTS.emscQuery);
  url.searchParams.set("format", "json");
  url.searchParams.set("start", new Date(sinceMs).toISOString());
  if (untilMs !== undefined) {
    url.searchParams.set("end", new Date(untilMs).toISOString());
  }
  url.searchParams.set("minmag", String(floorMagnitude((untilMs ?? Date.now()) - sinceMs)));
  url.searchParams.set("orderby", "time");
  url.searchParams.set("limit", "2000");

  const feed = await fetchJson(url.toString(), EmscFeed, { signal });

  return feed.features
    .map(fromFeature)
    .filter((event): event is GeoEvent => event !== null)
    .sort((a, b) => b.time - a.time);
}
