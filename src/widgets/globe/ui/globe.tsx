import "maplibre-gl/dist/maplibre-gl.css";
import { usePlaybackStore } from "@/features/timeline-replay";
import {
  ATMOSPHERE,
  DEFAULT_VIEW,
  FRESH_WINDOW_MS,
  LIVE_ANIM_WINDOW_MS,
  MAP_STYLE_URL,
  PLACE_VIEW_ZOOM,
  PLATES_URL,
} from "@/shared/config";
import type { GeoDataset, GeoEvent, GeoRenderer, LonLat } from "@/shared/geo";
import { useLocale } from "@/shared/i18n";
import { formatClock, formatCoords, useIsMobile, useNow } from "@/shared/lib";
import { useEffect, useRef, useState } from "react";
import MapGL, { type MapRef, type ViewStateChangeEvent } from "react-map-gl/maplibre";
import { DeckOverlay } from "./deck-overlay";
import { HoverTooltip } from "./hover-tooltip";

interface GlobeProps {
  dataset: GeoDataset;
  events: GeoEvent[];
  selectedEvent: GeoEvent | null;
  selection: unknown;
  origin: LonLat | null;
  hiddenLayers?: Set<string>;
  replayActive?: boolean;
  replaySequence?: GeoEvent[];
  replayMain?: GeoEvent | null;
  rippleWindowMs?: number;
  tsunamiWindowMs?: number;
  onSelect: (id: string | null) => void;
}

interface Screen {
  x: number;
  y: number;
}

interface GlobeMap {
  setProjection: (projection: { type: "globe" | "mercator" }) => void;
  getStyle: () => {
    layers?: Array<{ id: string; type: string; layout?: Record<string, unknown> }>;
  };
  setLayoutProperty: (id: string, name: string, value: unknown) => void;
  setSky: (sky: unknown) => void;
  addSource: (id: string, source: unknown) => void;
  addLayer: (layer: unknown, beforeId?: string) => void;
  getLayer: (id: string) => unknown;
  project: (lngLat: LonLat) => Screen;
  getZoom: () => number;
  once: (type: string, listener: () => void) => void;
  easeTo: (options: { center: LonLat; duration?: number }) => void;
  flyTo: (options: { center: LonLat; zoom?: number; duration?: number }) => void;
}

function localizeLabels(map: GlobeMap, locale: string) {
  for (const layer of map.getStyle().layers ?? []) {
    if (layer.type === "symbol" && layer.layout && "text-field" in layer.layout) {
      map.setLayoutProperty(layer.id, "text-field", [
        "coalesce",
        ["get", `name:${locale}`],
        ["get", "name"],
      ]);
    }
  }
}

function firstSymbolLayerId(map: GlobeMap): string | undefined {
  return map.getStyle().layers?.find((layer) => layer.type === "symbol")?.id;
}

function addPlateBoundaries(map: GlobeMap) {
  if (map.getLayer("tectonic-plates")) return;
  map.addSource("tectonic-plates", { type: "geojson", data: PLATES_URL });
  map.addLayer(
    {
      id: "tectonic-plates",
      type: "line",
      source: "tectonic-plates",
      paint: {
        "line-color": "#e8a13c",
        "line-opacity": 0.34,
        "line-width": ["interpolate", ["linear"], ["zoom"], 0, 0.5, 3, 1.1, 6, 2],
      },
    },
    firstSymbolLayerId(map),
  );
}

function toGlobeMap(map: unknown): GlobeMap {
  return map as GlobeMap;
}

function rawMap(ref: MapRef | null): GlobeMap | undefined {
  const map = ref?.getMap();
  return map ? toGlobeMap(map) : undefined;
}

const EMPTY_LAYERS: Set<string> = new Set();
const REPLAY_BASE_KEEP: Set<string> = new Set(["eq-fresh", "eq-shockwave"]);

export function Globe({
  dataset,
  events,
  selectedEvent,
  selection,
  origin,
  hiddenLayers = EMPTY_LAYERS,
  replayActive = false,
  replaySequence,
  replayMain,
  rippleWindowMs = 0,
  tsunamiWindowMs = 0,
  onSelect,
}: GlobeProps) {
  const mapRef = useRef<MapRef>(null);
  const isMobile = useIsMobile();
  const locale = useLocale((state) => state.locale);
  const playheadMs = usePlaybackStore((state) => state.playheadMs);
  const [ready, setReady] = useState(false);
  const [renderer, setRenderer] = useState<GeoRenderer | null>(null);

  useEffect(() => {
    let alive = true;
    dataset.loadRenderer?.().then((loaded) => {
      if (alive) setRenderer(loaded);
    });
    return () => {
      alive = false;
    };
  }, [dataset]);
  const pointer = useRef<Screen>({ x: 0, y: 0 });
  const hoveredId = useRef<string | null>(null);
  const lastFlownId = useRef<string | null>(null);
  const [hovered, setHovered] = useState<GeoEvent | null>(null);
  const [hoverPos, setHoverPos] = useState<Screen>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [center, setCenter] = useState<LonLat>([DEFAULT_VIEW.longitude, DEFAULT_VIEW.latitude]);
  const clock = useNow(1000);
  const [animNow, setAnimNow] = useState(() => Date.now());

  useEffect(() => {
    const map = rawMap(mapRef.current);
    if (!map || !ready || !map.getLayer("tectonic-plates")) return;
    map.setLayoutProperty(
      "tectonic-plates",
      "visibility",
      hiddenLayers.has("tectonic-plates") ? "none" : "visible",
    );
  }, [hiddenLayers, ready]);

  useEffect(() => {
    const map = rawMap(mapRef.current);
    if (map && ready) localizeLabels(map, locale);
  }, [locale, ready]);

  useEffect(() => {
    if (!origin) return;
    rawMap(mapRef.current)?.flyTo({
      center: origin,
      zoom: PLACE_VIEW_ZOOM,
      duration: 1600,
    });
  }, [origin]);

  useEffect(() => {
    if (!ready || !selectedEvent || lastFlownId.current === selectedEvent.id) return;
    const map = rawMap(mapRef.current);
    if (!map) return;
    lastFlownId.current = selectedEvent.id;
    map.flyTo({
      center: selectedEvent.coordinates,
      zoom: Math.max(map.getZoom(), PLACE_VIEW_ZOOM),
      duration: 900,
    });
  }, [selectedEvent, ready]);

  useEffect(() => {
    const hasWave = events.some(
      (event) => clock - event.time < LIVE_ANIM_WINDOW_MS && event.value >= 3.5,
    );
    if (!hasWave) {
      setAnimNow(clock);
      return;
    }
    let raf = 0;
    let last = 0;
    const loop = (time: number) => {
      if (time - last >= 33) {
        last = time;
        setAnimNow(Date.now());
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [events, clock]);

  const replayLayers =
    replayActive && replayMain && replaySequence?.length && renderer?.buildReplayLayers
      ? renderer.buildReplayLayers(replaySequence, replayMain, {
          playheadMs,
          rippleWindowMs,
          tsunamiWindowMs,
        })
      : [];

  const allBaseLayers = renderer
    ? renderer.buildLayers(events, {
        now: animNow,
        selectedId: selectedEvent?.id ?? null,
        freshWindowMs: FRESH_WINDOW_MS,
        origin,
        onHover: (event) => {
          const id = event?.id ?? null;
          if (id !== hoveredId.current) {
            hoveredId.current = id;
            setHovered(event);
          }
          if (event) setHoverPos({ ...pointer.current });
        },
        onSelect: (event) => onSelect(event.id),
      })
    : [];
  const baseLayers = replayActive
    ? allBaseLayers.filter((layer) => REPLAY_BASE_KEEP.has(layer.id))
    : allBaseLayers;

  const selectionLayers =
    selectedEvent && selection != null && renderer?.buildSelectionLayers
      ? renderer.buildSelectionLayers(selection, selectedEvent)
      : [];
  const layers = [...baseLayers, ...selectionLayers, ...replayLayers].filter(
    (layer) => !hiddenLayers.has(layer.id),
  );

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        pointer.current = {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        };
        if (hoveredId.current) setHoverPos(pointer.current);
      }}
    >
      <MapGL
        ref={mapRef}
        initialViewState={DEFAULT_VIEW}
        mapStyle={MAP_STYLE_URL}
        style={{ position: "absolute", inset: 0 }}
        attributionControl={false}
        dragRotate={false}
        cursor={hovered ? "pointer" : dragging ? "grabbing" : "default"}
        onLoad={(event) => {
          const map = toGlobeMap(event.target);
          map.setProjection({ type: "globe" });
          map.setSky(ATMOSPHERE);
          localizeLabels(map, locale);
          addPlateBoundaries(map);
          map.once("render", () => setReady(true));
        }}
        onDragStart={() => setDragging(true)}
        onDragEnd={() => setDragging(false)}
        onMoveEnd={(event: ViewStateChangeEvent) =>
          setCenter([event.viewState.longitude, event.viewState.latitude])
        }
      >
        {ready && (
          <DeckOverlay
            layers={layers}
            onClick={(info) => {
              if (!info.object) onSelect(null);
            }}
          />
        )}
      </MapGL>

      <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-col gap-0.5 font-mono text-[11px] text-subtle transition-[left] duration-200 md:group-data-[left-open=true]/shell:left-[316px]">
        <span>{formatCoords(center[1], center[0])}</span>
        <span className="text-muted">{formatClock(clock)}</span>
      </div>

      {!isMobile && !replayActive && hovered && hovered.id !== selectedEvent?.id && (
        <HoverTooltip
          dataset={dataset}
          event={hovered}
          now={clock}
          origin={origin}
          x={hoverPos.x}
          y={hoverPos.y}
        />
      )}
    </div>
  );
}
