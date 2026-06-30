import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { useView, useViewActions } from "@/shared/router";
import { CalendarRange, X } from "lucide-react";
import { useEffect, useState } from "react";
import { parseInput, toInput } from "../lib/date";

const DATE_INPUT =
  "min-w-0 flex-1 rounded-md border border-line bg-surface-2 px-2 py-1 text-[11px] text-subtle [color-scheme:dark]";

export function DateRangePopover() {
  const { from, to } = useView();
  const { setRange } = useViewActions();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [fromStr, setFromStr] = useState(toInput(from));
  const [toStr, setToStr] = useState(toInput(to));
  const custom = from !== undefined && to !== undefined;

  useEffect(() => {
    setFromStr(toInput(from));
    setToStr(toInput(to));
  }, [from, to]);

  const apply = () => {
    const start = parseInput(fromStr, false);
    const end = parseInput(toStr, true);
    if (start !== null && end !== null && start < end) {
      setRange(start, end);
      setOpen(false);
    }
  };

  const reset = () => {
    setRange(null, null);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={t.dateRange.title}
        title={t.dateRange.title}
        className={cn(
          "flex h-full w-9 items-center justify-center rounded-lg border transition",
          custom
            ? "border-accent/60 bg-accent/15 text-accent"
            : "border-line bg-surface-2 text-subtle hover:text-fg",
        )}
      >
        <CalendarRange className="size-4" />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-hidden
            tabIndex={-1}
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 z-40 mt-2 w-60 rounded-xl border border-line bg-surface p-3 shadow-2xl">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs uppercase tracking-wide text-muted">
                {t.dateRange.label}
              </span>
              {custom && (
                <button
                  type="button"
                  onClick={reset}
                  className="flex items-center gap-0.5 text-[11px] text-muted transition hover:text-fg"
                >
                  <X className="size-3" /> {t.dateRange.reset}
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={fromStr}
                max={toStr || undefined}
                onChange={(event) => setFromStr(event.target.value)}
                className={DATE_INPUT}
                aria-label={t.dateRange.dateFrom}
              />
              <span className="text-muted">—</span>
              <input
                type="date"
                value={toStr}
                min={fromStr || undefined}
                onChange={(event) => setToStr(event.target.value)}
                className={DATE_INPUT}
                aria-label={t.dateRange.dateTo}
              />
            </div>
            <button
              type="button"
              onClick={apply}
              disabled={!fromStr || !toStr}
              className="mt-2 w-full rounded-md border border-line bg-surface-2 py-1 text-[11px] text-subtle transition hover:text-fg disabled:opacity-50"
            >
              {t.dateRange.apply}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
