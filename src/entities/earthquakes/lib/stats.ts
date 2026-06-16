import type { GeoEvent, StatPanel, StatsContext } from "@/shared/geo";
import { haversineKm } from "@/shared/geo";
import { formatCount, formatDistance, formatRelative } from "@/shared/lib";
import { formatMagnitude } from "./scale";

const HOUR_MS = 60 * 60 * 1000;
const TREND_BUCKETS = 12;
const MAG_MIN = 2;
const MAG_MAX = 8;
const MAG_STEP = 0.25;
const MAG_BARS = Math.round((MAG_MAX - MAG_MIN) / MAG_STEP);

const MAG_LABELS = Array.from({ length: MAG_BARS }, (_, i) => {
  const lo = MAG_MIN + i * MAG_STEP;
  return `M ${lo.toFixed(2)}–${(lo + MAG_STEP).toFixed(2)}`;
});

function spanLabel(spanMs: number): string {
  const hours = spanMs / HOUR_MS;
  if (hours <= 1.5) return "1 ч";
  if (hours <= 26) return `${Math.round(hours)} ч`;
  return `${Math.round(hours / 24)} дн`;
}

function trendPoints(events: GeoEvent[], sinceMs: number, untilMs: number): number[] {
  const size = (untilMs - sinceMs) / TREND_BUCKETS || 1;
  const counts = new Array<number>(TREND_BUCKETS).fill(0);
  for (const event of events) {
    const index = Math.floor((event.time - sinceMs) / size);
    if (index >= 0 && index < TREND_BUCKETS) {
      counts[index] = (counts[index] ?? 0) + 1;
    }
  }
  return counts;
}

function trendLabels(sinceMs: number, untilMs: number): string[] {
  const size = (untilMs - sinceMs) / TREND_BUCKETS;
  return Array.from({ length: TREND_BUCKETS }, (_, i) =>
    formatRelative(sinceMs + (i + 0.5) * size, untilMs),
  );
}

function trendDirection(points: number[]): "up" | "down" | "flat" {
  const half = Math.floor(points.length / 2);
  const past = points.slice(0, half).reduce((sum, n) => sum + n, 0);
  const recent = points.slice(half).reduce((sum, n) => sum + n, 0);
  if (recent > past * 1.1) return "up";
  if (recent < past * 0.9) return "down";
  return "flat";
}

function magnitudeBars(events: GeoEvent[]): number[] {
  const bars = new Array<number>(MAG_BARS).fill(0);
  for (const event of events) {
    if (event.value < MAG_MIN) continue;
    const index = Math.min(MAG_BARS - 1, Math.floor((event.value - MAG_MIN) / MAG_STEP));
    bars[index] = (bars[index] ?? 0) + 1;
  }
  return bars;
}

function magnitudeBarIndex(magnitude: number): number {
  return Math.min(MAG_BARS - 1, Math.max(0, Math.floor((magnitude - MAG_MIN) / MAG_STEP)));
}

function strongestOf(events: GeoEvent[]): GeoEvent | undefined {
  return events.reduce<GeoEvent | undefined>(
    (max, event) => (max && max.value >= event.value ? max : event),
    undefined,
  );
}

function nearestOf(events: GeoEvent[], origin: [number, number]) {
  return events.reduce<{ event: GeoEvent; distance: number } | undefined>((best, event) => {
    const distance = haversineKm(origin, event.coordinates);
    return best && best.distance <= distance ? best : { event, distance };
  }, undefined);
}

function toneForMagnitude(magnitude: number): StatPanel["tone"] {
  if (magnitude >= 6) return "critical";
  if (magnitude >= 4.5) return "warning";
  return "default";
}

export function buildEarthquakeStats(events: GeoEvent[], ctx: StatsContext): StatPanel[] {
  const { origin, sinceMs, untilMs } = ctx;
  const points = trendPoints(events, sinceMs, untilMs);

  const panels: StatPanel[] = [
    {
      id: "activity",
      title: `Активность · ${spanLabel(untilMs - sinceMs)}`,
      value: formatCount(events.length),
      caption: "событий",
      trend: {
        points,
        labels: trendLabels(sinceMs, untilMs),
        unit: "событ.",
        direction: trendDirection(points),
      },
    },
  ];

  const strongest = strongestOf(events);
  if (strongest) {
    panels.push({
      id: "strongest",
      title: "Сильнейшее событие",
      value: formatMagnitude(strongest.value),
      caption: strongest.label,
      eventId: strongest.id,
      tone: toneForMagnitude(strongest.value),
    });
  }

  const significant = events.filter((event) => event.value >= 4.5).length;
  panels.push({
    id: "magnitudes",
    title: "Распределение магнитуд",
    value: formatCount(significant),
    caption: "значимых · M4.5+",
    distribution: {
      bars: magnitudeBars(events),
      labels: MAG_LABELS,
      unit: "событ.",
      activeIndex: strongest ? magnitudeBarIndex(strongest.value) : undefined,
    },
  });

  if (origin) {
    const nearest = nearestOf(events, origin);
    if (nearest) {
      panels.push({
        id: "nearest",
        title: "Ближайшее к точке",
        value: formatDistance(nearest.distance),
        caption: nearest.event.label,
        eventId: nearest.event.id,
        tone: toneForMagnitude(nearest.event.value),
      });
    }
  }

  return panels;
}
