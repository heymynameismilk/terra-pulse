import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { type PointerEvent, useId, useState } from "react";

interface SparklineProps {
  points: number[];
  labels?: string[];
  unit?: string;
  height?: number;
  className?: string;
}

export function Sparkline({ points, labels, unit, height = 46, className }: SparklineProps) {
  const gradientId = useId();
  const t = useT();
  const [hover, setHover] = useState<number | null>(null);
  if (points.length < 2) return null;

  const n = points.length;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = max - min || 1;
  const xOf = (i: number) => (i / (n - 1)) * 100;
  const yOf = (value: number) => height - 3 - ((value - min) / span) * (height - 6);

  const line = points
    .map((value, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(2)} ${yOf(value).toFixed(2)}`)
    .join(" ");
  const area = `${line} L100 ${height} L0 ${height} Z`;

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    setHover(Math.min(n - 1, Math.max(0, Math.round(ratio * (n - 1)))));
  };

  const active = hover !== null ? points[hover] : undefined;

  return (
    <div
      className={cn("relative h-12 w-full", className)}
      onPointerMove={onMove}
      onPointerLeave={() => setHover(null)}
    >
      <svg
        viewBox={`0 0 100 ${height}`}
        className="h-full w-full"
        preserveAspectRatio="none"
        role="img"
        aria-label={t.charts.trend}
      >
        <title>{t.charts.trend}</title>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.28} />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#${gradientId})`} />
        <path
          d={line}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {hover !== null && (
          <line
            x1={xOf(hover)}
            x2={xOf(hover)}
            y1={0}
            y2={height}
            stroke="var(--color-line-strong)"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>

      {hover !== null && active !== undefined && (
        <>
          <span
            className="pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-2 ring-base"
            style={{ left: `${xOf(hover)}%`, top: `${(yOf(active) / height) * 100}%` }}
          />
          <span
            className="pointer-events-none absolute top-0 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-fg tabular-nums"
            style={{ left: `${Math.min(88, Math.max(12, xOf(hover)))}%` }}
          >
            {active}
            {unit ? ` ${unit}` : ""}
            {labels?.[hover] ? ` · ${labels[hover]}` : ""}
          </span>
        </>
      )}
    </div>
  );
}
