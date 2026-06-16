import type { GeoDataset } from "@/shared/geo";
import { useView } from "@/shared/router";
import { type ReactNode, createContext, useContext } from "react";

interface RegistryValue {
  datasets: GeoDataset[];
  byId: Map<string, GeoDataset>;
}

const RegistryContext = createContext<RegistryValue | null>(null);

export function DatasetRegistryProvider({
  datasets,
  children,
}: {
  datasets: GeoDataset[];
  children: ReactNode;
}) {
  const value: RegistryValue = {
    datasets,
    byId: new Map(datasets.map((dataset) => [dataset.id, dataset])),
  };
  return <RegistryContext value={value}>{children}</RegistryContext>;
}

export function useDatasetRegistry(): GeoDataset[] {
  const ctx = useContext(RegistryContext);
  if (!ctx) throw new Error("DatasetRegistryProvider is missing in the tree");
  return ctx.datasets;
}

export function useActiveDataset(): GeoDataset {
  const ctx = useContext(RegistryContext);
  if (!ctx) throw new Error("DatasetRegistryProvider is missing in the tree");
  const { dataset } = useView();
  const fallback = ctx.datasets[0];
  if (!fallback) throw new Error("Dataset registry is empty");
  return ctx.byId.get(dataset) ?? fallback;
}
