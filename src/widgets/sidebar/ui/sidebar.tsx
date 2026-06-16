import { EventFilters } from "@/features/event-filters";
import { LayersPanel } from "@/features/layers-panel";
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
  return (
    <aside
      className={cn(
        "absolute bottom-0 left-0 top-0 z-20 w-[300px] border-r border-line bg-surface/70 backdrop-blur-md transition-transform duration-200",
        open ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="flex h-full flex-col overflow-y-auto">
        <CollapsibleSection title="Фильтры">
          <EventFilters />
        </CollapsibleSection>

        {availableLayers.size > 0 && (
          <CollapsibleSection title="Слои">
            <LayersPanel
              hidden={hiddenLayers}
              setHidden={setHiddenLayers}
              available={availableLayers}
            />
          </CollapsibleSection>
        )}

        <div className="mt-auto px-4 py-4 text-[11px] leading-relaxed text-muted">
          Источники: USGS · EMSC
          <br />
          Геокодинг: Open-Meteo
          <br />
          Тайлы: CARTO · MapLibre
        </div>
      </div>

      <SidebarHandle side="left" open={open} onToggle={onToggle} />
    </aside>
  );
}
