import type { LayerGroup } from "@/shared/geo";
import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { useUiStore } from "@/shared/model";
import { useActiveDataset } from "@/shared/registry";
import { Eye, EyeOff } from "lucide-react";

export function LayersPanel() {
  const t = useT();
  const groups = useActiveDataset().layerGroups ?? [];
  const hidden = useUiStore((state) => state.hiddenLayers);
  const available = useUiStore((state) => state.availableLayers);
  const setHidden = useUiStore((state) => state.setHiddenLayers);
  const toggle = (group: LayerGroup) => {
    const visible = group.layerIds.every((id) => !hidden.has(id));
    const next = new Set(hidden);
    for (const id of group.layerIds) {
      if (visible) next.add(id);
      else next.delete(id);
    }
    setHidden(next);
  };

  return (
    <ul className="flex flex-col gap-2.5">
      {groups
        .filter((group) => available.has(group.id))
        .map((group) => {
          const visible = group.layerIds.every((id) => !hidden.has(id));
          const meta = t.layers[group.id as keyof typeof t.layers];
          return (
            <li key={group.id}>
              <button
                type="button"
                onClick={() => toggle(group)}
                aria-pressed={visible}
                className={cn(
                  "flex w-full items-start gap-2.5 text-left transition",
                  visible ? "text-fg" : "text-muted",
                )}
              >
                {visible ? (
                  <Eye className="mt-0.5 size-4 shrink-0 text-accent" />
                ) : (
                  <EyeOff className="mt-0.5 size-4 shrink-0" />
                )}
                <span className="min-w-0">
                  <span className="block text-xs font-medium">{meta?.label}</span>
                  <span className="block text-[11px] leading-snug text-muted">{meta?.desc}</span>
                </span>
              </button>
            </li>
          );
        })}
    </ul>
  );
}
