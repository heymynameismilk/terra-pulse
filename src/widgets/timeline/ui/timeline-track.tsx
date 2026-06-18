import type { GeoDataset, GeoEvent } from "@/shared/geo";
import { colorForValue, rgbCss } from "@/shared/geo";
import { useEffect, useRef, useState } from "react";

interface TimelineTrackProps {
  dataset: GeoDataset;
  sequence: GeoEvent[];
  startMs: number;
  endMs: number;
  playheadMs: number;
  onSeek: (ms: number) => void;
}

const STEPS = [
  1_000, 5_000, 15_000, 30_000, 60_000, 300_000, 900_000, 1_800_000, 3_600_000, 10_800_000,
  21_600_000, 43_200_000, 86_400_000, 172_800_000, 604_800_000, 1_209_600_000, 2_592_000_000,
];

const p2 = (value: number) => String(value).padStart(2, "0");

function niceStep(span: number): number {
  for (const step of STEPS) {
    if (span / step <= 7) return step;
  }
  return STEPS[STEPS.length - 1] ?? 2_592_000_000;
}

function formatTick(ms: number, step: number): string {
  const date = new Date(ms);
  if (step < 60_000)
    return `${p2(date.getHours())}:${p2(date.getMinutes())}:${p2(date.getSeconds())}`;
  if (step < 86_400_000) return `${p2(date.getHours())}:${p2(date.getMinutes())}`;
  return `${p2(date.getDate())}.${p2(date.getMonth() + 1)}`;
}

export function TimelineTrack({
  dataset,
  sequence,
  startMs,
  endMs,
  playheadMs,
  onSeek,
}: TimelineTrackProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const panX = useRef(0);
  const [view, setView] = useState({ start: startMs, end: endMs });

  useEffect(() => {
    setView({ start: startMs, end: endMs });
  }, [startMs, endMs]);

  const viewSpan = view.end - view.start || 1;
  const pct = (ms: number) => ((ms - view.start) / viewSpan) * 100;

  const rectWidth = () => trackRef.current?.getBoundingClientRect().width ?? 1;

  const timeAtClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return view.start;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return view.start + ratio * viewSpan;
  };

  const seekFromClientX = (clientX: number) => {
    onSeek(Math.min(endMs, Math.max(startMs, timeAtClientX(clientX))));
  };

  const panBy = (deltaMs: number) => {
    setView((current) => {
      const span = current.end - current.start;
      const start = Math.max(startMs, Math.min(endMs - span, current.start + deltaMs));
      return { start, end: start + span };
    });
  };

  const onWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const horizontal = event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY);
    if (horizontal) {
      const amount = event.shiftKey ? event.deltaY : event.deltaX;
      panBy((amount / rect.width) * viewSpan);
      return;
    }
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const cursorMs = view.start + ratio * viewSpan;
    const fullSpan = endMs - startMs || 1;
    const factor = event.deltaY < 0 ? 0.82 : 1 / 0.82;
    const span = Math.min(fullSpan, Math.max(fullSpan / 400, viewSpan * factor));
    let start = cursorMs - ratio * span;
    let end = start + span;
    if (start < startMs) {
      start = startMs;
      end = start + span;
    }
    if (end > endMs) {
      end = endMs;
      start = end - span;
    }
    setView({ start, end });
  };

  const step = niceStep(viewSpan);
  const ticks: number[] = [];
  for (let t = Math.ceil(view.start / step) * step; t <= view.end; t += step) ticks.push(t);

  const playheadPct = pct(playheadMs);
  const fullSpan = endMs - startMs || 1;
  const thumbLeft = ((view.start - startMs) / fullSpan) * 100;
  const thumbWidth = (viewSpan / fullSpan) * 100;

  return (
    <div
      ref={trackRef}
      className="relative h-11 select-none overflow-hidden rounded-md bg-surface-2/60"
      onWheel={onWheel}
    >
      <div
        className="absolute inset-x-0 top-0 h-4 cursor-grab border-line border-b active:cursor-grabbing"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          panX.current = event.clientX;
        }}
        onPointerMove={(event) => {
          if (event.buttons !== 1) return;
          const delta = event.clientX - panX.current;
          panX.current = event.clientX;
          panBy((-delta / rectWidth()) * viewSpan);
        }}
      >
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute top-0.5 whitespace-nowrap font-mono text-[9px] text-muted tabular-nums"
            style={{ left: `${pct(tick)}%` }}
          >
            <span className="-translate-x-1/2 -top-1 absolute left-0 h-1 w-px bg-line" />
            <span className="-translate-x-1/2 absolute left-0">{formatTick(tick, step)}</span>
          </span>
        ))}
      </div>

      <div
        className="absolute inset-x-0 top-4 bottom-0 cursor-pointer"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          seekFromClientX(event.clientX);
        }}
        onPointerMove={(event) => {
          if (event.buttons === 1) seekFromClientX(event.clientX);
        }}
      >
        {sequence.map((event) => {
          if (event.time < view.start || event.time > view.end) return null;
          const height = Math.max(4, (Math.max(0, event.value - 2) / 6) * 22);
          return (
            <span
              key={event.id}
              className="absolute bottom-0 w-0.5 -translate-x-1/2 rounded-t-sm"
              style={{
                left: `${pct(event.time)}%`,
                height: `${height}px`,
                background: rgbCss(colorForValue(event.value, dataset.value.legend)),
                opacity: 0.85,
              }}
            />
          );
        })}
      </div>

      {playheadPct >= 0 && playheadPct <= 100 && (
        <>
          <div
            className="pointer-events-none absolute inset-y-0 left-0 bg-accent/10"
            style={{ width: `${playheadPct}%` }}
          />
          <div
            className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-fg"
            style={{ left: `${playheadPct}%` }}
          />
        </>
      )}

      {thumbWidth < 99.5 && (
        <div className="absolute inset-x-0 bottom-0 h-1.5">
          <div
            className="absolute h-full cursor-grab rounded-full bg-fg/35 transition-colors hover:bg-fg/55 active:cursor-grabbing"
            style={{ left: `${thumbLeft}%`, width: `${thumbWidth}%` }}
            onPointerDown={(event) => {
              event.stopPropagation();
              event.currentTarget.setPointerCapture(event.pointerId);
              panX.current = event.clientX;
            }}
            onPointerMove={(event) => {
              if (event.buttons !== 1) return;
              const delta = event.clientX - panX.current;
              panX.current = event.clientX;
              panBy((delta / rectWidth()) * fullSpan);
            }}
          />
        </div>
      )}
    </div>
  );
}
