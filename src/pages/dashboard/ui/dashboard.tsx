import { LocateButton } from "@/features/locate-me";
import { PlaceSearch } from "@/features/place-search";
import { useActiveDataset } from "@/shared/registry";
import { periodLabel, useView } from "@/shared/router";
import { CenteredSpinner, ErrorBoundary } from "@/shared/ui";
import { Sidebar } from "@/widgets/sidebar";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { Suspense, useState } from "react";
import { DashboardContent } from "./dashboard-content";

export function DashboardPage() {
  const dataset = useActiveDataset();
  const view = useView();
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [hiddenLayers, setHiddenLayers] = useState<Set<string>>(() => new Set());
  const [availableLayers, setAvailableLayers] = useState<Set<string>>(() => new Set());

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-base text-fg">
      <header className="relative flex items-center gap-3 border-b border-line px-4 py-2">
        <img src="/globe.svg" alt="" className="size-7" />
        <h1 className="min-w-0 truncate text-sm font-semibold text-fg">Terra Pulse</h1>
        <p className="pointer-events-none absolute left-1/2 -translate-x-1/2 truncate text-base font-medium text-fg">
          {periodLabel(view)}
        </p>
        <div className="ml-auto flex items-center gap-2">
          <div className="w-56">
            <PlaceSearch />
          </div>
          <LocateButton />
        </div>
      </header>

      <div className="group/shell relative flex min-h-0 flex-1" data-left-open={leftOpen}>
        <Sidebar
          open={leftOpen}
          onToggle={() => setLeftOpen((value) => !value)}
          hiddenLayers={hiddenLayers}
          setHiddenLayers={setHiddenLayers}
          availableLayers={availableLayers}
        />
        <div className="relative min-h-0 flex-1">
          <QueryErrorResetBoundary>
            {({ reset }) => (
              <ErrorBoundary
                onReset={reset}
                fallback={(retry) => (
                  <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
                    <p className="text-sm text-subtle">Не удалось загрузить данные.</p>
                    <p className="max-w-sm text-xs text-muted">
                      Источник мог быть недоступен из вашей сети. Проверьте соединение и попробуйте
                      снова.
                    </p>
                    <button
                      type="button"
                      onClick={retry}
                      className="rounded-xl border border-line bg-surface-2 px-4 py-2 text-sm text-fg transition hover:border-line-strong"
                    >
                      Повторить
                    </button>
                  </div>
                )}
              >
                <Suspense fallback={<CenteredSpinner label="Загрузка событий…" />}>
                  <DashboardContent
                    dataset={dataset}
                    rightOpen={rightOpen}
                    setRightOpen={setRightOpen}
                    hiddenLayers={hiddenLayers}
                    setAvailableLayers={setAvailableLayers}
                  />
                </Suspense>
              </ErrorBoundary>
            )}
          </QueryErrorResetBoundary>
        </div>
      </div>
    </div>
  );
}
