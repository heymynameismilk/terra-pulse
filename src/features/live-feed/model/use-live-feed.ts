import type { ConnectionStatus, GeoDataset, GeoEvent } from "@/shared/geo";
import { useLocale } from "@/shared/i18n";
import { WINDOW_MS, isCustomRange, isHistorical, useView } from "@/shared/router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useLiveStore } from "./event-store";

const FLUSH_INTERVAL_MS = 250;

export interface LiveFeed {
  events: GeoEvent[];
  status: ConnectionStatus;
  liveCount: number;
}

export function useLiveFeed(dataset: GeoDataset): LiveFeed {
  const view = useView();
  // Static catalogs carry the whole set at once under a stable key, so the
  // time window never triggers a refetch.
  const locale = useLocale((state) => state.locale);
  const temporal = dataset.timeline != null;
  const live = temporal && !isHistorical(view);
  // Static catalogs label themselves in the active locale, so it is part of
  // their cache key; the set itself never changes, so it never goes stale.
  const rangeKey = !temporal
    ? `static:${locale}`
    : isCustomRange(view)
      ? `${view.from}:${view.to}`
      : view.window;

  const { data: backfill } = useSuspenseQuery({
    queryKey: ["backfill", dataset.id, rangeKey],
    queryFn: ({ signal }) => {
      if (!temporal) return dataset.loadBackfill({ signal, sinceMs: 0 });
      return isCustomRange(view)
        ? dataset.loadBackfill({ signal, sinceMs: view.from, untilMs: view.to })
        : dataset.loadBackfill({
            signal,
            sinceMs: Date.now() - WINDOW_MS[view.window],
          });
    },
    staleTime: live ? 60_000 : temporal ? 5 * 60_000 : Number.POSITIVE_INFINITY,
    refetchInterval: live ? 60_000 : false,
  });

  const storeEvents = useLiveStore((state) => state.byId);
  const status = useLiveStore((state) => state.status);
  const received = useLiveStore((state) => state.received);
  const reset = useLiveStore((state) => state.reset);
  const pushMany = useLiveStore((state) => state.pushMany);
  const setStatus = useLiveStore((state) => state.setStatus);

  useEffect(() => {
    reset();
    if (!live || !dataset.subscribe) return;

    const buffer: GeoEvent[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;
    const flush = () => {
      timer = undefined;
      pushMany(buffer.splice(0));
    };

    const dispose = dataset.subscribe({
      onEvent: (event) => {
        buffer.push(event);
        timer ??= setTimeout(flush, FLUSH_INTERVAL_MS);
      },
      onStatus: setStatus,
    });

    return () => {
      if (timer) clearTimeout(timer);
      dispose();
    };
  }, [dataset, live, reset, pushMany, setStatus]);

  const merged = new Map<string, GeoEvent>();
  for (const event of backfill) merged.set(event.id, event);
  if (live) {
    for (const [id, event] of storeEvents) merged.set(id, event);
  }

  return {
    events: [...merged.values()],
    status: live ? status : "idle",
    liveCount: received,
  };
}

export function useLiveStatus(): { status: ConnectionStatus; received: number } {
  return {
    status: useLiveStore((state) => state.status),
    received: useLiveStore((state) => state.received),
  };
}
