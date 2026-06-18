import { useLiveStatus } from "@/features/live-feed";
import { useT } from "@/shared/i18n";
import { useActiveDataset } from "@/shared/registry";
import { isCustomRange, isHistorical, useView } from "@/shared/router";
import { ConnDot } from "@/shared/ui";
import { Archive } from "lucide-react";

export function ConnectionPill() {
  const view = useView();
  const t = useT();
  const dataset = useActiveDataset();
  const { status, received } = useLiveStatus();

  if (dataset.temporal === false) return null;

  if (isHistorical(view)) {
    const label = isCustomRange(view)
      ? t.connection.dateRange
      : view.window === "7d"
        ? t.connection.days7
        : t.connection.days30;
    return (
      <span className="flex h-9 items-center gap-2 rounded-xl border border-line bg-surface-2 px-3 text-xs text-subtle">
        <Archive className="size-3.5 text-muted" />
        {t.connection.archive} · {label}
      </span>
    );
  }

  return (
    <span className="flex h-9 items-center gap-2 rounded-xl border border-line bg-surface-2 px-3 text-xs">
      <ConnDot status={status} />
      <span className="text-subtle">{t.status[status]}</span>
      <span className="font-mono text-muted tabular-nums">{received}</span>
    </span>
  );
}
