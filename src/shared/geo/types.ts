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

export interface GeoDataset {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  valueLabel: string;
  formatValue: (value: number) => string;
  classifyValue?: (value: number) => string;
  legend: LegendBand[];
  realtime: boolean;
  // Whether events live on a timeline. false = a static catalog (no period
  // control, no live feed/pill, listed by value instead of time).
  temporal?: boolean;
  loadBackfill: (params: BackfillParams) => Promise<GeoEvent[]>;
  subscribe?: (handlers: FeedHandlers) => () => void;
  buildStats: (events: GeoEvent[], ctx: StatsContext) => StatPanel[];
  loadSelection?: (event: GeoEvent, signal?: AbortSignal) => Promise<unknown>;
  loadArticle?: (
    event: GeoEvent,
    locale: string,
    signal?: AbortSignal,
  ) => Promise<EventArticle | null>;
  buildReplaySequence?: (main: GeoEvent, events: GeoEvent[]) => GeoEvent[];
  loadRenderer?: () => Promise<GeoRenderer>;
}
