import { fetchJson } from "@/shared/api";
import { ENDPOINTS } from "@/shared/config";
import type { BackfillParams, GeoEvent } from "@/shared/geo";
import { z } from "zod";
import { floorMagnitude, summaryFeed } from "../lib/source-range";

const UsgsFeature = z.object({
  id: z.string(),
  properties: z.object({
    mag: z.number().nullable(),
    place: z.string().nullish(),
    time: z.number(),
    url: z.string().nullish(),
    detail: z.string().nullish(),
    magType: z.string().nullish(),
    mmi: z.number().nullish(),
    cdi: z.number().nullish(),
    alert: z.string().nullish(),
    tsunami: z.number().nullish(),
    felt: z.number().nullish(),
    sig: z.number().nullish(),
    status: z.string().nullish(),
  }),
  geometry: z.object({
    coordinates: z.array(z.number()),
  }),
});

const UsgsFeed = z.object({
  features: z.array(UsgsFeature),
});

function fdsnUrl(sinceMs: number, untilMs: number): string {
  const url = new URL(ENDPOINTS.usgsQuery);
  url.searchParams.set("format", "geojson");
  url.searchParams.set("starttime", new Date(sinceMs).toISOString());
  url.searchParams.set("endtime", new Date(untilMs).toISOString());
  url.searchParams.set("minmagnitude", String(floorMagnitude(untilMs - sinceMs)));
  url.searchParams.set("orderby", "time");
  url.searchParams.set("limit", "20000");
  return url.toString();
}

function fromFeature(feature: z.infer<typeof UsgsFeature>): GeoEvent | null {
  const props = feature.properties;
  const [lon, lat, depth] = feature.geometry.coordinates;
  if (props.mag === null || lon === undefined || lat === undefined) return null;

  return {
    id: feature.id,
    coordinates: [lon, lat],
    time: props.time,
    value: props.mag,
    label: props.place ?? "Неизвестный регион",
    properties: {
      depth: depth ?? null,
      url: props.url ?? null,
      detail: props.detail ?? null,
      magType: props.magType ?? null,
      mmi: props.mmi ?? null,
      cdi: props.cdi ?? null,
      alert: props.alert ?? null,
      tsunami: props.tsunami ?? 0,
      felt: props.felt ?? null,
      sig: props.sig ?? null,
      status: props.status ?? null,
    },
  };
}

export async function loadUsgsEarthquakes({
  signal,
  sinceMs,
  untilMs,
}: BackfillParams): Promise<GeoEvent[]> {
  const url =
    untilMs !== undefined
      ? fdsnUrl(sinceMs, untilMs)
      : ENDPOINTS.usgsFeed(summaryFeed(Date.now() - sinceMs));

  const feed = await fetchJson(url, UsgsFeed, { signal });

  return feed.features
    .map(fromFeature)
    .filter((event): event is GeoEvent => event !== null)
    .sort((a, b) => b.time - a.time);
}
