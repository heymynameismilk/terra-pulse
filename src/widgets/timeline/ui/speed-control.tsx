import { usePlaybackStore } from "@/features/timeline-replay";
import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { useState } from "react";

const SPEEDS = [0.1, 0.25, 0.5, 1, 2];

export function SpeedControl() {
  const t = useT();
  const speed = usePlaybackStore((state) => state.speed);
  const realtime = usePlaybackStore((state) => state.realtime);
  const setSpeed = usePlaybackStore((state) => state.setSpeed);
  const setRealtime = usePlaybackStore((state) => state.setRealtime);
  const [open, setOpen] = useState(false);

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={t.timeline.speed}
        className="rounded-md px-2 py-1 font-mono text-[11px] text-subtle tabular-nums transition hover:bg-surface-2 hover:text-fg"
      >
        {realtime ? "1:1" : `${speed}×`}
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
          <div className="absolute right-0 bottom-full z-40 mb-2 overflow-hidden rounded-lg border border-line bg-surface-2 shadow-xl">
            {SPEEDS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setSpeed(value);
                  setOpen(false);
                }}
                className={cn(
                  "block w-full px-3 py-1.5 text-left font-mono text-[11px] tabular-nums transition hover:bg-line",
                  !realtime && value === speed ? "text-fg" : "text-muted",
                )}
              >
                {value}×
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setRealtime(true);
                setOpen(false);
              }}
              className={cn(
                "block w-full border-line border-t px-3 py-1.5 text-left text-[11px] transition hover:bg-line",
                realtime ? "text-fg" : "text-muted",
              )}
            >
              {t.timeline.realtime}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
