import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { type PointerEvent, useState } from "react";

interface BarDistributionProps {
  bars: number[];
  labels?: string[];
  unit?: string;
  activeIndex?: number;
  height?: number;
  className?: string;
}

const SLOT = 6;
const GAP = 2;

export function BarDistribution({
  bars,
  labels,
  unit,
  activeIndex,
  height = 40,
  className,
}: BarDistributionProps) {
  const t = useT();
  const [hover, setHover] = useState<number | null>(null);
  if (bars.length === 0) return null;

  const n = bars.length;
  const max = Math.max(1, ...bars);
  const width = n * SLOT;
  const items = bars.map((value, index) => ({
    index,
    value,
    x: index * SLOT,
    h: Math.max(2, (value / max) * height),
    active: index === activeIndex || index === hover,
  }));

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    setHover(Math.min(n - 1, Math.max(0, Math.floor(ratio * n))));
  };

  const hoveredValue = hover !== null ? bars[hover] : undefined;

  return (
    <div
      className={cn("relative h-10 w-full", className)}
      onPointerMove={onMove}
      onPointerLeave={() => setHover(null)}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-full w-full"
        preserveAspectRatio="none"
        role="img"
        aria-label={t.charts.distribution}
      >
        <title>{t.charts.distribution}</title>
        {items.map((item) => (
          <rect
            key={item.x}
            x={item.x}
            y={height - item.h}
            width={SLOT - GAP}
            height={item.h}
            rx={1}
            fill={item.active ? "var(--color-accent)" : "var(--color-line-strong)"}
          />
        ))}
      </svg>

      {hover !== null && hoveredValue !== undefined && (
        <span
          className="pointer-events-none absolute top-0 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-line bg-surface-2 px-1.5 py-0.5 text-[10px] text-fg"
          style={{ left: `${Math.min(85, Math.max(15, (hover / n) * 100))}%` }}
        >
          {labels?.[hover] ?? `#${hover + 1}`}: {hoveredValue}
          {unit ? ` ${unit}` : ""}
        </span>
      )}
    </div>
  );
}
