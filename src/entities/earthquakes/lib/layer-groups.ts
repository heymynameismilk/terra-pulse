export interface LayerGroup {
  id: string;
  label: string;
  desc: string;
  layerIds: string[];
}

export const LAYER_GROUPS: LayerGroup[] = [
  {
    id: "shakemap",
    label: "Изолинии интенсивности",
    desc: "Контуры ShakeMap (MMI) выбранного события.",
    layerIds: ["eq-shakemap"],
  },
  {
    id: "shockwave",
    label: "Сейсмические волны",
    desc: "Расходящиеся кольца от свежих толчков (M≥3.5) — анимация распространения волн.",
    layerIds: ["eq-shockwave"],
  },
  {
    id: "fresh",
    label: "Свежие события",
    desc: "Синее кольцо у толчков за последние 15 минут.",
    layerIds: ["eq-fresh"],
  },
  {
    id: "plates",
    label: "Тектонические плиты",
    desc: "Границы литосферных плит (Bird, 2002) — толчки трассируют их швы.",
    layerIds: ["tectonic-plates"],
  },
];
