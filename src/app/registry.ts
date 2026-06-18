import { earthquakesDataset } from "@/entities/earthquakes";
import { volcanoesDataset } from "@/entities/volcanoes";
import type { GeoDataset } from "@/shared/geo";

export const datasets: GeoDataset[] = [earthquakesDataset, volcanoesDataset];
