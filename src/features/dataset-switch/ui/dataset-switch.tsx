import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { useDatasetRegistry } from "@/shared/registry";
import { useView, useViewActions } from "@/shared/router";
import { Radio } from "lucide-react";
import { useTransition } from "react";

export function DatasetSwitch() {
  const datasets = useDatasetRegistry();
  const { dataset: activeId } = useView();
  const { setDataset } = useViewActions();
  const t = useT();
  const [pending, startTransition] = useTransition();

  return (
    <div className={cn("flex flex-col gap-1 transition-opacity", pending && "opacity-70")}>
      {datasets.map((dataset) => {
        const active = dataset.id === activeId;
        const meta = t.datasets[dataset.id as keyof typeof t.datasets];
        return (
          <button
            key={dataset.id}
            type="button"
            onClick={() => startTransition(() => setDataset(dataset.id))}
            className={cn(
              "flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition",
              active
                ? "border-line-strong bg-surface-2"
                : "border-transparent hover:bg-surface-2/60",
            )}
          >
            <span className="flex flex-1 flex-col">
              <span className={cn("text-sm", active ? "text-fg" : "text-subtle")}>
                {meta?.title ?? dataset.title}
              </span>
              <span className="text-xs text-muted">{meta?.subtitle ?? dataset.subtitle}</span>
            </span>
            {dataset.timeline?.realtime && (
              <Radio className={cn("size-3.5 shrink-0", active ? "text-accent" : "text-muted")} />
            )}
          </button>
        );
      })}
    </div>
  );
}
