import type { BackfillParams, GeoEvent } from "@/shared/geo";
import { loadEmscEarthquakes } from "./emsc";
import { usgsHealth } from "./source-health";
import { loadUsgsEarthquakes } from "./usgs";

const USGS_TIMEOUT_MS = 5000;

function withTimeout<T>(
  run: (signal: AbortSignal) => Promise<T>,
  ms: number,
  outer?: AbortSignal,
): Promise<T> {
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  outer?.addEventListener("abort", onAbort);
  const timer = setTimeout(() => controller.abort(), ms);
  return run(controller.signal).finally(() => {
    clearTimeout(timer);
    outer?.removeEventListener("abort", onAbort);
  });
}

export async function loadEarthquakes(params: BackfillParams): Promise<GeoEvent[]> {
  if (usgsHealth.reachable) {
    try {
      return await withTimeout(
        (signal) => loadUsgsEarthquakes({ ...params, signal }),
        USGS_TIMEOUT_MS,
        params.signal,
      );
    } catch (error) {
      if (params.signal?.aborted) throw error;
      usgsHealth.reachable = false;
    }
  }
  return loadEmscEarthquakes(params);
}
