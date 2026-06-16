import { ENDPOINTS } from "@/shared/config";
import type { FeedHandlers, GeoEvent } from "@/shared/geo";
import { createReconnectingSocket } from "@/shared/lib";
import { z } from "zod";

const EmscMessage = z.object({
  action: z.string(),
  data: z.object({
    id: z.string(),
    properties: z.object({
      mag: z.number(),
      time: z.string(),
      lat: z.number(),
      lon: z.number(),
      depth: z.number().nullish(),
      flynn_region: z.string().nullish(),
    }),
  }),
});

function fromMessage(message: z.infer<typeof EmscMessage>): GeoEvent {
  const { id, properties } = message.data;
  return {
    id,
    coordinates: [properties.lon, properties.lat],
    time: Date.parse(properties.time),
    value: properties.mag,
    label: properties.flynn_region ?? "Неизвестный регион",
    properties: { depth: properties.depth ?? null, action: message.action },
  };
}

export function subscribeEarthquakes(handlers: FeedHandlers): () => void {
  return createReconnectingSocket(ENDPOINTS.seismicPortalWs, {
    onStatus: handlers.onStatus,
    onMessage: (raw) => {
      const parsed = EmscMessage.safeParse(raw);
      if (parsed.success) handlers.onEvent(fromMessage(parsed.data));
    },
  });
}
