import type { GeoDataset, GeoEvent, LonLat } from "@/shared/geo";
import { cn, formatCount } from "@/shared/lib";
import { type SortMode, useView, useViewActions } from "@/shared/router";
import { CollapsibleSection, SidebarHandle } from "@/shared/ui";
import { EventList } from "@/widgets/event-list";
import { Insights } from "@/widgets/insights";

interface RightSidebarProps {
  open: boolean;
  onToggle: () => void;
  dataset: GeoDataset;
  visible: GeoEvent[];
  selectedId: string | null;
  origin: LonLat | null;
  sinceMs: number;
  untilMs: number;
  onSelect: (id: string | null) => void;
}

export function RightSidebar({
  open,
  onToggle,
  dataset,
  visible,
  selectedId,
  origin,
  sinceMs,
  untilMs,
  onSelect,
}: RightSidebarProps) {
  const { sort } = useView();
  const { setSort } = useViewActions();

  const feedControls = (
    <div className="flex items-center gap-2">
      <span className="font-mono text-xs text-muted tabular-nums">
        {formatCount(visible.length)}
      </span>
      <select
        value={sort}
        onChange={(event) => setSort(event.target.value as SortMode)}
        className="rounded-md border border-line bg-surface-2 px-2 py-1 text-[11px] text-subtle outline-none transition hover:text-fg"
        aria-label="Сортировка ленты"
      >
        <option value="newest">По времени</option>
        <option value="strongest">По магнитуде</option>
        <option value="nearest" disabled={!origin}>
          По расстоянию
        </option>
      </select>
    </div>
  );

  return (
    <aside
      className={cn(
        "absolute bottom-0 right-0 top-0 z-20 w-[360px] border-l border-line bg-surface/70 backdrop-blur-md transition-transform duration-200",
        open ? "translate-x-0" : "translate-x-full",
      )}
    >
      <div className="flex h-full flex-col overflow-hidden">
        <CollapsibleSection title="Сводка">
          <Insights
            dataset={dataset}
            events={visible}
            origin={origin}
            sinceMs={sinceMs}
            untilMs={untilMs}
            onSelect={onSelect}
          />
        </CollapsibleSection>

        <CollapsibleSection title="Лента событий" fill headerRight={feedControls}>
          <EventList
            dataset={dataset}
            events={visible}
            selectedId={selectedId}
            origin={origin}
            onSelect={onSelect}
          />
        </CollapsibleSection>
      </div>

      <SidebarHandle side="right" open={open} onToggle={onToggle} />
    </aside>
  );
}
