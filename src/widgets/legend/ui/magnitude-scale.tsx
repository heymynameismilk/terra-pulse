import type { GeoDataset } from "@/shared/geo";
import { rgbCss } from "@/shared/geo";
import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";

export function MagnitudeScale({
  dataset,
  className,
}: {
  dataset: GeoDataset;
  className?: string;
}) {
  const t = useT();
  const bands = dataset.value.legend;
  const minFrom = Math.min(...bands.map((band) => band.from));
  const ticks = bands.filter((band) => band.from > minFrom);
  const lo = ticks[0]?.from ?? minFrom;
  const hi = ticks.at(-1)?.from ?? lo + 1;
  const span = hi - lo || 1;

  const gradient = `linear-gradient(90deg, ${bands
    .map((band) => {
      const pct = Math.max(0, Math.min(100, ((band.from - lo) / span) * 100));
      return `${rgbCss(band.color)} ${pct.toFixed(1)}%`;
    })
    .join(", ")})`;

  return (
    <div
      className={cn(
        "pointer-events-none w-48 select-none rounded-lg border border-line bg-surface/80 px-2.5 py-1.5 backdrop-blur",
        className,
      )}
    >
      <div className="mb-1 text-[10px] uppercase tracking-wide text-muted">
        {t.value[dataset.value.label as keyof typeof t.value] ?? dataset.value.label}
      </div>
      <div className="h-1.5 w-full rounded-full" style={{ background: gradient }} />
      <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
        {ticks.map((band) => (
          <span key={band.from}>{band.from}</span>
        ))}
      </div>
    </div>
  );
}
