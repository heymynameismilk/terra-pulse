import type { Layer } from "@deck.gl/core";

export type LonLat = [number, number];

export type Rgb = [number, number, number];

export interface GeoEvent {
  id: string;
  coordinates: LonLat;
  time: number;
  value: number;
  label: string;
  properties: Record<string, unknown>;
}

export interface LegendBand {
  from: number;
  color: Rgb;
  label: string;
}

export type ConnectionStatus = "idle" | "connecting" | "open" | "reconnecting" | "closed";

export interface StatTrend {
  points: number[];
  labels?: string[];
  unit?: string;
  deltaLabel?: string;
  direction?: "up" | "down" | "flat";
}

export interface StatDistribution {
  bars: number[];
  labels?: string[];
  unit?: string;
  activeIndex?: number;
}

export interface StatPanel {
  id: string;
  title: string;
  value: string;
  caption?: string;
  eventId?: string;
  tone?: "default" | "positive" | "warning" | "critical";
  trend?: StatTrend;
  distribution?: StatDistribution;
}

export interface StatsContext {
  origin: LonLat | null;
  sinceMs: number;
  untilMs: number;
}

export interface LayerContext {
  now: number;
  selectedId: string | null;
  freshWindowMs: number;
  origin: LonLat | null;
  onHover: (event: GeoEvent | null) => void;
  onSelect: (event: GeoEvent) => void;
}

export interface ReplayContext {
  playheadMs: number;
  rippleWindowMs: number;
  tsunamiWindowMs: number;
}

export interface GeoRenderer {
  buildLayers: (events: GeoEvent[], ctx: LayerContext) => Layer[];
  buildSelectionLayers?: (selection: unknown, event: GeoEvent) => Layer[];
  buildReplayLayers?: (sequence: GeoEvent[], main: GeoEvent, ctx: ReplayContext) => Layer[];
}

export interface BackfillParams {
  signal?: AbortSignal;
  sinceMs: number;
  untilMs?: number;
}

export interface FeedHandlers {
  onEvent: (event: GeoEvent) => void;
  onStatus: (status: ConnectionStatus) => void;
}

export interface EventArticle {
  title: string;
  extract: string;
  url: string;
  thumbnail?: string;
}

// The domain's primary scalar: drives the filter slider, legend and value
// formatting. classify is an optional localized qualifier (e.g. "strong").
export interface ValueAxis {
  label: string;
  min: number;
  max: number;
  step: number;
  format: (value: number) => string;
  classify?: (value: number) => string;
  legend: LegendBand[];
}

// A toggleable group of deck/map layers owned by a dataset. Label/desc come
// from i18n (Dict.layers, keyed by id).
export interface LayerGroup {
  id: string;
  layerIds: string[];
}

export interface DetailField {
  label: string;
  value: string;
  hint?: string;
}

// The domain-specific body of the event card (everything beyond the shared
// frame of value + name + coordinates + distance + article).
export interface DetailModel {
  fields: DetailField[];
  badges?: Array<{ text: string; tone?: "warning" | "critical" }>;
  bearing?: number | null;
}

// Presence declares the domain lives on a timeline (period control, time feed,
// relative time). Absence = a static catalog.
export interface TimelineCapability {
  realtime?: boolean;
}

export interface LayerResolveContext {
  events: GeoEvent[];
  now: number;
  selection: unknown;
}

export interface GeoDataset {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  value: ValueAxis;
  timeline?: TimelineCapability;
  layerGroups?: LayerGroup[];
  resolveLayers?: (ctx: LayerResolveContext) => string[];
  loadBackfill: (params: BackfillParams) => Promise<GeoEvent[]>;
  subscribe?: (handlers: FeedHandlers) => () => void;
  buildStats: (events: GeoEvent[], ctx: StatsContext) => StatPanel[];
  buildDetail?: (event: GeoEvent) => DetailModel;
  loadSelection?: (event: GeoEvent, signal?: AbortSignal) => Promise<unknown>;
  loadArticle?: (
    event: GeoEvent,
    locale: string,
    signal?: AbortSignal,
  ) => Promise<EventArticle | null>;
  buildReplaySequence?: (main: GeoEvent, events: GeoEvent[]) => GeoEvent[];
  loadRenderer?: () => Promise<GeoRenderer>;
}
