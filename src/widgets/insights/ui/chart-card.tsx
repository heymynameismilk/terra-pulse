import type { StatPanel } from "@/shared/geo";
import { BarDistribution, Sparkline, StatNumber } from "@/shared/ui";

export function ChartCard({ panel }: { panel: StatPanel }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm text-subtle">{panel.title}</span>
        {panel.caption && <span className="truncate text-xs text-muted">{panel.caption}</span>}
      </div>
      <StatNumber className="mt-1.5" value={panel.value} tone={panel.tone} />
      {panel.trend && (
        <div className="mt-2">
          <Sparkline
            points={panel.trend.points}
            labels={panel.trend.labels}
            unit={panel.trend.unit}
          />
        </div>
      )}
      {panel.distribution && (
        <div className="mt-2">
          <BarDistribution
            bars={panel.distribution.bars}
            labels={panel.distribution.labels}
            unit={panel.distribution.unit}
            activeIndex={panel.distribution.activeIndex}
          />
        </div>
      )}
    </div>
  );
}
