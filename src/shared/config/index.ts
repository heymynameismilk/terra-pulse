export const ENDPOINTS = {
  geocoding: "https://geocoding-api.open-meteo.com/v1/search",
  usgsFeed: (feed: string) =>
    `https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/${feed}.geojson`,
  usgsQuery: "https://earthquake.usgs.gov/fdsnws/event/1/query",
  emscQuery: "https://www.seismicportal.eu/fdsnws/event/1/query",
  seismicPortalWs: "wss://www.seismicportal.eu/standing_order/websocket",
} as const;

export const MAP_STYLE_URL = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

export const FRESH_WINDOW_MS = 15 * 60 * 1000;

export const LIVE_ANIM_WINDOW_MS = 90_000;

export const DEFAULT_VIEW = { longitude: 25, latitude: 35, zoom: 1.45 } as const;

export const PLACE_VIEW_ZOOM = 5.4;
