import type { LayerGroup } from "@/shared/geo";

export const LAYER_GROUPS: LayerGroup[] = [
  { id: "shakemap", layerIds: ["eq-shakemap"] },
  { id: "shockwave", layerIds: ["eq-shockwave"] },
  { id: "plates", layerIds: ["tectonic-plates"] },
];
