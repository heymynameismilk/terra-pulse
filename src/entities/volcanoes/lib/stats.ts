import type { GeoEvent, StatPanel, StatsContext } from "@/shared/geo";
import { useLocale } from "@/shared/i18n";
import { formatCount } from "@/shared/lib";
import { formatElevation } from "./scale";

const STEP = 0.5;
const BARS = 14;

const STATS_I18N = {
  ru: { count: "Вулканов", units: "вулканов", highest: "Самый высокий", distribution: "Высоты" },
  en: { count: "Volcanoes", units: "volcanoes", highest: "Highest", distribution: "Elevations" },
} as const;

function elevationBars(events: GeoEvent[]): number[] {
  const bars = new Array<number>(BARS).fill(0);
  for (const event of events) {
    const index = Math.min(BARS - 1, Math.max(0, Math.floor(event.value / STEP)));
    bars[index] = (bars[index] ?? 0) + 1;
  }
  return bars;
}

function highestOf(events: GeoEvent[]): GeoEvent | undefined {
  return events.reduce<GeoEvent | undefined>(
    (max, event) => (max && max.value >= event.value ? max : event),
    undefined,
  );
}

export function buildVolcanoStats(events: GeoEvent[], _ctx: StatsContext): StatPanel[] {
  const l = STATS_I18N[useLocale.getState().locale];
  const highest = highestOf(events);

  const panels: StatPanel[] = [
    {
      id: "count",
      title: l.distribution,
      value: formatCount(events.length),
      caption: l.units,
      distribution: {
        bars: elevationBars(events),
        unit: l.units,
        activeIndex: highest ? Math.min(BARS - 1, Math.floor(highest.value / STEP)) : undefined,
      },
    },
  ];

  if (highest) {
    panels.push({
      id: "highest",
      title: l.highest,
      value: formatElevation(highest.value),
      caption: highest.label,
      eventId: highest.id,
      tone: "warning",
    });
  }

  return panels;
}
