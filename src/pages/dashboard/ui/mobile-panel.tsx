import { DatasetSwitch } from "@/features/dataset-switch";
import { EventFilters } from "@/features/event-filters";
import { LayersPanel } from "@/features/layers-panel";
import type { GeoDataset, GeoEvent, LonLat } from "@/shared/geo";
import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { type SortMode, useView, useViewActions } from "@/shared/router";
import { EventList } from "@/widgets/event-list";
import { EventDetail } from "@/widgets/globe";
import { Insights } from "@/widgets/insights";
import { List, PieChart, Play, SlidersHorizontal, Waypoints } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Tab = "filters" | "summary" | "feed" | "event";

interface MobilePanelProps {
  dataset: GeoDataset;
  visible: GeoEvent[];
  selectedEvent: GeoEvent | null;
  selectedId: string | null;
  origin: LonLat | null;
  sinceMs: number;
  untilMs: number;
  now: number;
  hiddenLayers: Set<string>;
  setHiddenLayers: (next: Set<string>) => void;
  availableLayers: Set<string>;
  hasSequence: boolean;
  sequenceLength: number;
  onPlaySequence: () => void;
  onSelect: (id: string | null) => void;
}

const NAV_ITEM = "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] transition";

export function MobilePanel({
  dataset,
  visible,
  selectedEvent,
  selectedId,
  origin,
  sinceMs,
  untilMs,
  now,
  hiddenLayers,
  setHiddenLayers,
  availableLayers,
  hasSequence,
  sequenceLength,
  onPlaySequence,
  onSelect,
}: MobilePanelProps) {
  const t = useT();
  const { sort } = useView();
  const { setSort } = useViewActions();
  const [tab, setTab] = useState<Tab | null>(null);
  const temporal = dataset.temporal !== false;
  const sortValue = temporal ? sort : sort === "newest" ? "strongest" : sort;

  const lastSel = useRef<string | null>(null);
  useEffect(() => {
    const id = selectedEvent?.id ?? null;
    if (id !== lastSel.current) {
      lastSel.current = id;
      setTab(id ? "event" : null);
    }
  }, [selectedEvent]);

  const toggle = (key: Tab) => setTab((current) => (current === key ? null : key));

  const items: Array<{ key: Tab; label: string; Icon: typeof List }> = [
    { key: "filters", label: t.nav.filters, Icon: SlidersHorizontal },
    { key: "summary", label: t.nav.summary, Icon: PieChart },
    { key: "feed", label: temporal ? t.nav.feed : t.nav.catalog, Icon: List },
  ];
  if (selectedEvent) items.push({ key: "event", label: t.nav.event, Icon: Waypoints });

  return (
    <div className="md:hidden">
      {tab && (
        <button
          type="button"
          aria-label={t.sidebar.closePanel}
          className="absolute inset-x-0 top-0 bottom-[var(--nav-h)] z-30 bg-black/40"
          onClick={() => setTab(null)}
        />
      )}

      {tab && (
        <div className="absolute inset-x-0 bottom-[var(--nav-h)] z-40 flex max-h-[72dvh] flex-col rounded-t-2xl border border-line border-b-0 bg-surface/95 backdrop-blur-md">
          <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-line" />

          {tab === "filters" && (
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3">
              <section className="space-y-2">
                <h3 className="text-xs uppercase tracking-wide text-muted">{t.sidebar.datasets}</h3>
                <DatasetSwitch />
              </section>
              {availableLayers.size > 0 && (
                <section className="space-y-2">
                  <h3 className="text-xs uppercase tracking-wide text-muted">{t.sidebar.layers}</h3>
                  <LayersPanel
                    hidden={hiddenLayers}
                    setHidden={setHiddenLayers}
                    available={availableLayers}
                  />
                </section>
              )}
              <section className="space-y-2">
                <h3 className="text-xs uppercase tracking-wide text-muted">{t.sidebar.filters}</h3>
                <EventFilters />
              </section>
            </div>
          )}

          {tab === "summary" && (
            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              <Insights
                dataset={dataset}
                events={visible}
                origin={origin}
                sinceMs={sinceMs}
                untilMs={untilMs}
                onSelect={onSelect}
              />
            </div>
          )}

          {tab === "feed" && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-center justify-end px-3 py-2">
                <select
                  value={sortValue}
                  onChange={(event) => setSort(event.target.value as SortMode)}
                  className="rounded-md border border-line bg-surface-2 px-2 py-1 text-[11px] text-subtle outline-none"
                  aria-label={t.sort.aria}
                >
                  {temporal && <option value="newest">{t.sort.newest}</option>}
                  <option value="strongest">{t.sort.strongest}</option>
                  <option value="nearest" disabled={!origin}>
                    {t.sort.nearest}
                  </option>
                </select>
              </div>
              <EventList
                dataset={dataset}
                events={visible}
                selectedId={selectedId}
                origin={origin}
                onSelect={onSelect}
              />
            </div>
          )}

          {tab === "event" && selectedEvent && (
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
              <EventDetail
                dataset={dataset}
                event={selectedEvent}
                now={now}
                origin={origin}
                onClose={() => onSelect(null)}
              />
              {hasSequence && (
                <button
                  type="button"
                  onClick={() => {
                    onPlaySequence();
                    setTab(null);
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs text-subtle transition hover:text-fg"
                >
                  <Play className="size-3.5" />
                  {t.event.playSeries} ({sequenceLength})
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <nav className="absolute inset-x-0 bottom-0 z-40 flex h-[var(--nav-h)] border-line border-t bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
        {items.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => toggle(key)}
            className={cn(NAV_ITEM, tab === key ? "text-accent" : "text-muted")}
          >
            <Icon className="size-5" />
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
