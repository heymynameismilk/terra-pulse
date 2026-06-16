import type { Layer, PickingInfo } from "@deck.gl/core";
import { MapboxOverlay } from "@deck.gl/mapbox";
import { useControl } from "react-map-gl/maplibre";

interface DeckOverlayProps {
  layers: Layer[];
  onClick?: (info: PickingInfo) => void;
}

export function DeckOverlay({ layers, onClick }: DeckOverlayProps) {
  const overlay = useControl<MapboxOverlay>(
    () => new MapboxOverlay({ interleaved: true, layers, onClick }),
  );
  overlay.setProps({ layers, onClick });
  return null;
}
