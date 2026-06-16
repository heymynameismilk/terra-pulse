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

const WINDOW_LABEL: Record<TimeWindow, string> = {
  "1h": "1ч",
  "6h": "6ч",
  "24h": "24ч",
  "7d": "7д",
  "30d": "30д",
};

export function EventFilters() {
  const dataset = useActiveDataset();
  const view = useView();
  const { minValue, window, from, to } = view;
  const { setMinValue, setWindow } = useViewActions();
  const custom = from !== undefined && to !== undefined;

  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-2">
        <span className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wide text-muted">
            {dataset.valueLabel} от
          </span>
          <span className="font-mono text-sm text-fg tabular-nums">
            {dataset.formatValue(minValue)}
          </span>
        </span>
        <input
          type="range"
          min={0}
          max={7}
          step={0.5}
          value={minValue}
          onChange={(event) => setMinValue(Number(event.target.value))}
          className="w-full accent-accent"
        />
      </label>

      <div className="flex flex-col gap-1.5">
        <span className="text-xs uppercase tracking-wide text-muted">Период</span>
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
                {WINDOW_LABEL[option]}
              </button>
            ))}
          </div>
          <DateRangePopover />
        </div>
        {isHistorical(view) && (
          <span className="text-[11px] text-muted">архив USGS · без реал-тайма</span>
        )}
      </div>
    </div>
  );
}
