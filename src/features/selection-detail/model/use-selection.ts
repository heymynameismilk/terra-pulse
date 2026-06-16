import type { GeoDataset, GeoEvent } from "@/shared/geo";
import { useQuery } from "@tanstack/react-query";

export function useSelection(dataset: GeoDataset, event: GeoEvent | null): unknown {
  const { data } = useQuery({
    queryKey: ["selection", dataset.id, event?.id ?? null],
    queryFn: ({ signal }) =>
      event && dataset.loadSelection ? dataset.loadSelection(event, signal) : null,
    enabled: Boolean(dataset.loadSelection && event),
    staleTime: 10 * 60_000,
  });
  return data ?? null;
}
