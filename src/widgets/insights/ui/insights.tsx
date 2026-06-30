import type { GeoDataset, GeoEvent, LonLat } from "@/shared/geo";
import { useLocale } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { ChartCard } from "./chart-card";
import { MiniStat } from "./mini-stat";

interface InsightsProps {
  dataset: GeoDataset;
  events: GeoEvent[];
  origin: LonLat | null;
  sinceMs: number;
  untilMs: number;
  onSelect: (id: string) => void;
}

export function Insights({ dataset, events, origin, sinceMs, untilMs, onSelect }: InsightsProps) {
  useLocale((state) => state.locale);
  const panels = dataset.buildStats(events, { origin, sinceMs, untilMs });
  const charts = panels.filter((panel) => panel.trend || panel.distribution);
  const minis = panels.filter((panel) => !panel.trend && !panel.distribution);

  return (
    <div className="flex flex-col gap-3">
      {charts.map((panel) => (
        <ChartCard key={panel.id} panel={panel} />
      ))}
      {minis.length > 0 && (
        <div className={cn("grid gap-3", minis.length === 1 ? "grid-cols-1" : "grid-cols-2")}>
          {minis.map((panel) => (
            <MiniStat key={panel.id} panel={panel} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  );
}
