import { DatasetSwitch } from "@/features/dataset-switch";
import { EventFilters } from "@/features/event-filters";
import { LayersPanel } from "@/features/layers-panel";
import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { CollapsibleSection, SidebarHandle } from "@/shared/ui";

interface SidebarProps {
  open: boolean;
  onToggle: () => void;
  hiddenLayers: Set<string>;
  setHiddenLayers: (next: Set<string>) => void;
  availableLayers: Set<string>;
}

export function Sidebar({
  open,
  onToggle,
  hiddenLayers,
  setHiddenLayers,
  availableLayers,
}: SidebarProps) {
  const t = useT();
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
          "absolute bottom-0 left-0 top-0 z-50 w-[300px] max-w-[85vw] border-r border-line bg-surface/80 backdrop-blur-md transition-transform duration-200 max-md:hidden md:bg-surface/70",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-full flex-col overflow-y-auto">
          <CollapsibleSection title={t.sidebar.datasets}>
            <DatasetSwitch />
          </CollapsibleSection>

          <CollapsibleSection title={t.sidebar.filters}>
            <EventFilters />
          </CollapsibleSection>

          {availableLayers.size > 0 && (
            <CollapsibleSection title={t.sidebar.layers}>
              <LayersPanel
                hidden={hiddenLayers}
                setHidden={setHiddenLayers}
                available={availableLayers}
              />
            </CollapsibleSection>
          )}

          <div className="mt-auto px-4 py-4 text-[11px] leading-relaxed text-muted">
            {t.sidebar.sources}: USGS · EMSC
            <br />
            {t.sidebar.geocoding}: Open-Meteo
            <br />
            {t.sidebar.tiles}: CARTO · MapLibre
          </div>
        </div>

        <SidebarHandle side="left" open={open} onToggle={onToggle} />
      </aside>
    </>
  );
}
