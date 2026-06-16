import type { Place } from "../model/types";

export function placeRegion(place: Place): string {
  return [place.admin1, place.country].filter(Boolean).join(", ");
}

export function PlaceLabel({ place }: { place: Place }) {
  const region = placeRegion(place);
  return (
    <span className="flex flex-col">
      <span className="text-sm text-fg">{place.name}</span>
      {region && <span className="text-xs text-muted">{region}</span>}
    </span>
  );
}
