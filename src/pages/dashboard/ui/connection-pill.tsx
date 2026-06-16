import { useLiveStatus } from "@/features/live-feed";
import { isCustomRange, isHistorical, useView } from "@/shared/router";
import { ConnDot, connectionLabel } from "@/shared/ui";
import { Archive } from "lucide-react";

export function ConnectionPill() {
  const view = useView();
  const { status, received } = useLiveStatus();

  if (isHistorical(view)) {
    const label = isCustomRange(view)
      ? "диапазон дат"
      : view.window === "7d"
        ? "7 дней"
        : "30 дней";
    return (
      <span className="flex h-9 items-center gap-2 rounded-xl border border-line bg-surface-2 px-3 text-xs text-subtle">
        <Archive className="size-3.5 text-muted" />
        Архив · {label}
      </span>
    );
  }

  return (
    <span className="flex h-9 items-center gap-2 rounded-xl border border-line bg-surface-2 px-3 text-xs">
      <ConnDot status={status} />
      <span className="text-subtle">{connectionLabel(status)}</span>
      <span className="font-mono text-muted tabular-nums">{received}</span>
    </span>
  );
}
