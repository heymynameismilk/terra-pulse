import type { GeoDataset, GeoEvent, LonLat } from "@/shared/geo";
import { useT } from "@/shared/i18n";
import { cn, formatCount } from "@/shared/lib";
import { useUiStore } from "@/shared/model";
import { type SortMode, useView, useViewActions } from "@/shared/router";
import { CollapsibleSection, SidebarHandle } from "@/shared/ui";
import { EventList } from "@/widgets/event-list";
import { Insights } from "@/widgets/insights";

interface RightSidebarProps {
  dataset: GeoDataset;
  visible: GeoEvent[];
  selectedId: string | null;
  origin: LonLat | null;
  sinceMs: number;
  untilMs: number;
  onSelect: (id: string | null) => void;
}

export function RightSidebar({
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
  const t = useT();
  const open = useUiStore((state) => state.rightOpen);
  const onToggle = useUiStore((state) => state.toggleRight);
  const temporal = dataset.timeline != null;
  const sortValue = temporal ? sort : sort === "newest" ? "strongest" : sort;

  const feedControls = (
    <div className="flex items-center gap-2">
      <span className="font-mono text-xs text-muted tabular-nums">
        {formatCount(visible.length)}
      </span>
      <select
        value={sortValue}
        onChange={(event) => setSort(event.target.value as SortMode)}
        className="rounded-md border border-line bg-surface-2 px-2 py-1 text-[11px] text-subtle outline-none transition hover:text-fg"
        aria-label={t.sort.aria}
      >
        {temporal && <option value="newest">{t.sort.newest}</option>}
        <option value="strongest">{t.sort.strongest}</option>
        <option value="nearest" disabled={!origin}>
          {t.sort.nearest}
        </option>
      </select>
    </div>
  );

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label={t.sidebar.closePanel}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={onToggle}
        />
      )}
      <aside
        className={cn(
          "absolute z-50 flex flex-col border-line bg-surface/80 backdrop-blur-md transition-transform duration-200 max-md:hidden",
          "inset-x-0 bottom-0 h-[80vh] rounded-t-2xl border-t",
          "md:inset-x-auto md:top-0 md:right-0 md:h-auto md:w-[360px] md:rounded-none md:border-t-0 md:border-l md:bg-surface/70",
          open
            ? "translate-y-0 md:translate-x-0"
            : "translate-y-full md:translate-y-0 md:translate-x-full",
        )}
      >
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-line md:hidden" />
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <CollapsibleSection title={t.sidebar.summary}>
            <Insights
              dataset={dataset}
              events={visible}
              origin={origin}
              sinceMs={sinceMs}
              untilMs={untilMs}
              onSelect={onSelect}
            />
          </CollapsibleSection>

          <CollapsibleSection
            title={temporal ? t.sidebar.feed : t.sidebar.catalog}
            fill
            headerRight={feedControls}
          >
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
    </>
  );
}
