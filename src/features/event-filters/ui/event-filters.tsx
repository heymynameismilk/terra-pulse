import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { useActiveDataset } from "@/shared/registry";
import {
  TIME_WINDOWS,
  type TimeWindow,
  isHistorical,
  useView,
  useViewActions,
} from "@/shared/router";
import { DateRangePopover } from "./date-range-popover";

export function EventFilters() {
  const dataset = useActiveDataset();
  const view = useView();
  const t = useT();
  const { minValue, window, from, to } = view;
  const { setMinValue, setWindow } = useViewActions();
  const custom = from !== undefined && to !== undefined;

  const windowLabel: Record<TimeWindow, string> = {
    "1h": t.filters.w1h,
    "6h": t.filters.w6h,
    "24h": t.filters.w24h,
    "7d": t.filters.w7d,
    "30d": t.filters.w30d,
  };

  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-2">
        <span className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wide text-muted">
            {t.value[dataset.value.label as keyof typeof t.value] ?? dataset.value.label}{" "}
            {t.filters.from}
          </span>
          <span className="font-mono text-sm text-fg tabular-nums">
            {dataset.value.format(minValue)}
          </span>
        </span>
        <input
          type="range"
          min={dataset.value.min}
          max={dataset.value.max}
          step={dataset.value.step}
          value={minValue}
          onChange={(event) => setMinValue(Number(event.target.value))}
          className="w-full accent-accent"
        />
      </label>

      {dataset.temporal !== false && (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs uppercase tracking-wide text-muted">{t.filters.period}</span>
          <div className="flex items-stretch gap-1.5">
            <div className="flex flex-1 gap-1 rounded-lg border border-line bg-surface-2 p-1">
              {TIME_WINDOWS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setWindow(option)}
                  className={cn(
                    "flex-1 rounded-md px-1.5 py-1.5 text-[11px] transition",
                    !custom && option === window
                      ? "bg-accent font-medium text-slate-950"
                      : "text-subtle hover:text-fg",
                  )}
                >
                  {windowLabel[option]}
                </button>
              ))}
            </div>
            <DateRangePopover />
          </div>
          {isHistorical(view) && (
            <span className="text-[11px] text-muted">{t.filters.archiveNote}</span>
          )}
        </div>
      )}
    </div>
  );
}
