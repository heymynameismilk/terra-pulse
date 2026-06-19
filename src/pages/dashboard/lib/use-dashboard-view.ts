import { useLiveFeed } from "@/features/live-feed";
import { useSelection } from "@/features/selection-detail";
import type { GeoDataset } from "@/shared/geo";
import { useNow } from "@/shared/lib";
import { useUiStore } from "@/shared/model";
import { WINDOW_MS, useOrigin, useView } from "@/shared/router";
import { useEffect, useMemo, useRef } from "react";
import { sortEvents } from "./sort-events";

export function useDashboardView(dataset: GeoDataset) {
  const { events } = useLiveFeed(dataset);
  const { minValue, sort, selected, from, to, window } = useView();
  const origin = useOrigin();
  const now = useNow(60_000);
  const setAvailableLayers = useUiStore((state) => state.setAvailableLayers);
  const setRightOpen = useUiStore((state) => state.setRightOpen);

  const temporal = dataset.timeline != null;
  const custom = from !== undefined && to !== undefined;
  const sinceMs = custom ? from : now - WINDOW_MS[window];
  const untilMs = custom ? to : now;

  const effectiveSort = temporal ? sort : sort === "newest" ? "strongest" : sort;
  const visible = sortEvents(
    events.filter(
      (event) =>
        event.value >= minValue && (!temporal || (event.time >= sinceMs && event.time <= untilMs)),
    ),
    effectiveSort,
    origin,
  );
  const selectedEvent = selected ? (events.find((event) => event.id === selected) ?? null) : null;
  const selection = useSelection(dataset, selectedEvent);

  const availableKey = useMemo(() => {
    const ids = dataset.resolveLayers
      ? dataset.resolveLayers({ events: visible, now, selection })
      : (dataset.layerGroups?.map((group) => group.id) ?? []);
    return ids.join(",");
  }, [dataset, visible, now, selection]);

  useEffect(() => {
    setAvailableLayers(new Set(availableKey ? availableKey.split(",") : []));
  }, [availableKey, setAvailableLayers]);

  const lastSelected = useRef<string | null>(null);
  useEffect(() => {
    const id = selectedEvent?.id ?? null;
    if (id && id !== lastSelected.current) setRightOpen(true);
    lastSelected.current = id;
  }, [selectedEvent, setRightOpen]);

  return { events, now, origin, temporal, sinceMs, untilMs, visible, selectedEvent, selection };
}
