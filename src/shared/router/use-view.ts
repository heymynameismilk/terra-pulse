import type { LonLat } from "@/shared/geo";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { startTransition } from "react";
import { type SortMode, type TimeWindow, type ViewSearch, viewSearchSchema } from "./search";

export function useView(): ViewSearch {
  return viewSearchSchema.parse(useSearch({ strict: false }));
}

export function useOrigin(): LonLat | null {
  const { lat, lon } = useView();
  return lat !== undefined && lon !== undefined ? [lon, lat] : null;
}

export interface PlaceSelection {
  name: string;
  lat: number;
  lon: number;
}

export function useViewActions() {
  const navigate = useNavigate();

  const update = (next: Partial<ViewSearch>) =>
    startTransition(() => {
      navigate({
        to: "/",
        search: (prev) => ({ ...(prev as ViewSearch), ...next }),
      });
    });

  return {
    // Filters are domain-specific (the value axis means magnitude vs
    // elevation, and a static catalog has no time window), so drop them when
    // switching datasets — the URL keeps only what applies to the new domain.
    setDataset: (dataset: string) =>
      update({
        dataset,
        selected: undefined,
        minValue: undefined,
        window: undefined,
        from: undefined,
        to: undefined,
      }),
    setPlace: (place: PlaceSelection | null) =>
      update(
        place
          ? { place: place.name, lat: place.lat, lon: place.lon }
          : { place: undefined, lat: undefined, lon: undefined },
      ),
    setMinValue: (minValue: number) => update({ minValue }),
    setWindow: (window: TimeWindow) =>
      update({ window, from: undefined, to: undefined, selected: undefined }),
    setRange: (from: number | null, to: number | null) =>
      update({ from: from ?? undefined, to: to ?? undefined, selected: undefined }),
    setSort: (sort: SortMode) => update({ sort }),
    select: (selected: string | null) => update({ selected: selected ?? undefined }),
  };
}
