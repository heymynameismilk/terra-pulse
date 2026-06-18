import type { GeoDataset, GeoEvent, LonLat } from "@/shared/geo";
import { colorForValue, haversineKm, rgbCss } from "@/shared/geo";
import { useT } from "@/shared/i18n";
import { cn, formatDistance, formatRelative, useNow } from "@/shared/lib";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useState } from "react";

interface EventListProps {
  dataset: GeoDataset;
  events: GeoEvent[];
  selectedId: string | null;
  origin: LonLat | null;
  onSelect: (id: string) => void;
}

export function EventList({ dataset, events, selectedId, origin, onSelect }: EventListProps) {
  "use no memo";
  const t = useT();
  const [scrollEl, setScrollEl] = useState<HTMLDivElement | null>(null);
  const now = useNow(30_000);
  const virtualizer = useVirtualizer({
    count: events.length,
    getScrollElement: () => scrollEl,
    estimateSize: () => 56,
    overscan: 12,
  });

  return (
    <div ref={setScrollEl} className="min-h-0 flex-1 overflow-auto">
      {events.length === 0 ? (
        <div className="flex h-full items-center justify-center px-4 text-center text-sm text-muted">
          {t.list.empty}
        </div>
      ) : (
        <div className="relative" style={{ height: virtualizer.getTotalSize() }}>
          {virtualizer.getVirtualItems().map((row) => {
            const event = events[row.index];
            if (!event) return null;
            const color = rgbCss(colorForValue(event.value, dataset.value.legend));
            const distance = origin ? haversineKm(origin, event.coordinates) : null;
            const active = event.id === selectedId;
            return (
              <button
                key={event.id}
                type="button"
                onClick={() => onSelect(event.id)}
                className={cn(
                  "absolute inset-x-0 flex items-center gap-3 border-b border-line/50 px-4 text-left transition",
                  active ? "bg-surface-2" : "hover:bg-surface-2/50",
                )}
                style={{ height: row.size, transform: `translateY(${row.start}px)` }}
              >
                <span
                  className="min-w-[3.75rem] shrink-0 whitespace-nowrap font-mono text-sm tabular-nums"
                  style={{ color }}
                >
                  {dataset.value.format(event.value)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-fg">{event.label}</span>
                  {dataset.timeline != null && (
                    <span className="block text-xs text-muted">
                      {formatRelative(event.time, now)}
                    </span>
                  )}
                </span>
                {distance !== null && (
                  <span className="shrink-0 font-mono text-xs text-muted tabular-nums">
                    {formatDistance(distance)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
