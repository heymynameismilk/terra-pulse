import { LIVE_ANIM_WINDOW_MS } from "@/shared/config";
import type { LayerResolveContext } from "@/shared/geo";

// Which earthquake layer groups currently have data to show.
export function resolveEarthquakeLayers({ events, now, selection }: LayerResolveContext): string[] {
  const ids = ["plates"];
  const hasContours = ((selection as { features?: unknown[] } | null)?.features?.length ?? 0) > 0;
  if (hasContours) ids.push("shakemap");
  if (events.some((e) => now - e.time >= 0 && now - e.time < LIVE_ANIM_WINDOW_MS && e.value >= 3.5))
    ids.push("shockwave");
  return ids;
}
