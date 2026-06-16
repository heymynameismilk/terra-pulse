import { fetchJson } from "@/shared/api";
import type { GeoEvent } from "@/shared/geo";
import { z } from "zod";
import { usgsHealth } from "./source-health";

const ContentRef = z.object({ url: z.string() });

const DetailSchema = z.object({
  properties: z.object({
    products: z.object({
      shakemap: z.array(z.object({ contents: z.record(z.string(), ContentRef) })).optional(),
    }),
  }),
});

const ContourFeature = z.object({
  type: z.string(),
  geometry: z.any(),
  properties: z.object({ value: z.number(), color: z.string().optional() }).passthrough(),
});

const ContourCollection = z.object({
  type: z.literal("FeatureCollection"),
  features: z.array(ContourFeature),
});

export type ShakeContours = z.infer<typeof ContourCollection>;

export async function loadShakeMap(
  event: GeoEvent,
  signal?: AbortSignal,
): Promise<ShakeContours | null> {
  const detailUrl = event.properties.detail;
  if (typeof detailUrl !== "string" || !usgsHealth.reachable) return null;

  const detail = await fetchJson(detailUrl, DetailSchema, { signal });
  const contourUrl =
    detail.properties.products.shakemap?.[0]?.contents["download/cont_mi.json"]?.url;
  if (!contourUrl) return null;

  return fetchJson(contourUrl, ContourCollection, { signal });
}
