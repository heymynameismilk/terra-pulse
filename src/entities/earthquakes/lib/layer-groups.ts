export interface LayerGroup {
  id: string;
  layerIds: string[];
}

// Labels/descriptions live in i18n (Dict.layers, keyed by id).
export const LAYER_GROUPS: LayerGroup[] = [
  { id: "shakemap", layerIds: ["eq-shakemap"] },
  { id: "shockwave", layerIds: ["eq-shockwave"] },
  { id: "plates", layerIds: ["tectonic-plates"] },
];
