import type { GeoDataset, GeoEvent, LonLat } from "@/shared/geo";
import { colorForValue, haversineKm, rgbCss } from "@/shared/geo";
import { formatDistance, formatRelative } from "@/shared/lib";
import { depthOf } from "../lib/event-props";

interface HoverTooltipProps {
  dataset: GeoDataset;
  event: GeoEvent;
  now: number;
  origin: LonLat | null;
  x: number;
  y: number;
}

export function HoverTooltip({ dataset, event, now, origin, x, y }: HoverTooltipProps) {
  const distance = origin ? haversineKm(origin, event.coordinates) : null;
  const depth = depthOf(event);
  const color = rgbCss(colorForValue(event.value, dataset.legend));

  return (
    <div
      className="pointer-events-none absolute z-20 w-max max-w-[240px] -translate-y-2"
      style={{ left: x + 16, top: y + 16 }}
    >
      <div className="rounded-lg border border-line bg-surface-2/95 px-3 py-2 shadow-xl backdrop-blur">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full" style={{ background: color }} />
          <span className="font-mono text-sm text-fg tabular-nums">
            {dataset.formatValue(event.value)}
          </span>
        </div>
        <div className="mt-1 text-xs text-subtle">{event.label}</div>
        <div className="mt-0.5 text-[11px] text-muted">
          {formatRelative(event.time, now)}
          {depth !== null && ` · ${depth.toFixed(0)} км`}
          {distance !== null && ` · ${formatDistance(distance)}`}
        </div>
      </div>
    </div>
  );
}
