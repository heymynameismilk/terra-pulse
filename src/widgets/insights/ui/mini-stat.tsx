import type { StatPanel } from "@/shared/geo";
import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";

const TONE: Record<NonNullable<StatPanel["tone"]>, string> = {
  default: "text-fg",
  positive: "text-positive",
  warning: "text-warning",
  critical: "text-critical",
};

export function MiniStat({
  panel,
  onSelect,
}: {
  panel: StatPanel;
  onSelect: (id: string) => void;
}) {
  const { eventId, caption } = panel;
  const t = useT();
  return (
    <div className="rounded-lg bg-surface-2/40 p-3">
      <div className="text-xs text-muted">{panel.title}</div>
      <div
        className={cn(
          "mt-1 font-mono text-xl font-light tabular-nums",
          TONE[panel.tone ?? "default"],
        )}
      >
        {panel.value}
      </div>
      {caption &&
        (eventId ? (
          <button
            type="button"
            onClick={() => onSelect(eventId)}
            className="mt-0.5 block max-w-full truncate text-left text-[11px] text-muted underline-offset-2 transition hover:text-accent hover:underline"
            title={t.insights.showOnMap}
          >
            {caption}
          </button>
        ) : (
          <div className="mt-0.5 truncate text-[11px] text-muted">{caption}</div>
        ))}
    </div>
  );
}
