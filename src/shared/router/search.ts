import { z } from "zod";

export const TIME_WINDOWS = ["1h", "6h", "24h", "7d", "30d"] as const;
export type TimeWindow = (typeof TIME_WINDOWS)[number];

export const SORT_MODES = ["newest", "strongest", "nearest"] as const;
export type SortMode = (typeof SORT_MODES)[number];

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export const WINDOW_MS: Record<TimeWindow, number> = {
  "1h": HOUR,
  "6h": 6 * HOUR,
  "24h": 24 * HOUR,
  "7d": 7 * DAY,
  "30d": 30 * DAY,
};

const LIVE_WINDOWS = new Set<TimeWindow>(["1h", "6h", "24h"]);

export function isLiveWindow(window: TimeWindow): boolean {
  return LIVE_WINDOWS.has(window);
}

export const rawSearchSchema = z.object({
  dataset: z.string().optional().catch(undefined),
  place: z.string().optional().catch(undefined),
  lat: z.coerce.number().optional().catch(undefined),
  lon: z.coerce.number().optional().catch(undefined),
  minValue: z.coerce.number().optional().catch(undefined),
  window: z.enum(TIME_WINDOWS).optional().catch(undefined),
  from: z.coerce.number().optional().catch(undefined),
  to: z.coerce.number().optional().catch(undefined),
  sort: z.enum(SORT_MODES).optional().catch(undefined),
  selected: z.string().optional().catch(undefined),
});

export const viewSearchSchema = z.object({
  dataset: z.string().catch("earthquakes"),
  place: z.string().optional().catch(undefined),
  lat: z.coerce.number().optional().catch(undefined),
  lon: z.coerce.number().optional().catch(undefined),
  minValue: z.coerce.number().catch(0),
  window: z.enum(TIME_WINDOWS).catch("24h"),
  from: z.coerce.number().optional().catch(undefined),
  to: z.coerce.number().optional().catch(undefined),
  sort: z.enum(SORT_MODES).catch("newest"),
  selected: z.string().optional().catch(undefined),
});

export type ViewSearch = z.infer<typeof viewSearchSchema>;

type RangeInput = Pick<ViewSearch, "window" | "from" | "to">;

export function isCustomRange(view: RangeInput): view is RangeInput & {
  from: number;
  to: number;
} {
  return view.from !== undefined && view.to !== undefined;
}

export function isHistorical(view: RangeInput): boolean {
  return isCustomRange(view) || !isLiveWindow(view.window);
}

export function rangeBounds(view: RangeInput): {
  sinceMs: number;
  untilMs: number;
} {
  if (isCustomRange(view)) return { sinceMs: view.from, untilMs: view.to };
  const now = Date.now();
  return { sinceMs: now - WINDOW_MS[view.window], untilMs: now };
}

const PERIOD_KEY: Record<TimeWindow, string> = {
  "1h": "h1",
  "6h": "h6",
  "24h": "h24",
  "7d": "d7",
  "30d": "d30",
};

export function periodKey(view: RangeInput): string {
  return isCustomRange(view) ? "custom" : PERIOD_KEY[view.window];
}
