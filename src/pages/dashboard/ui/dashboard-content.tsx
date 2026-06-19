import type { GeoDataset } from "@/shared/geo";
import { useT } from "@/shared/i18n";
import { cn, useIsMobile } from "@/shared/lib";
import { useUiStore } from "@/shared/model";
import { useViewActions } from "@/shared/router";
import { ErrorBoundary } from "@/shared/ui";
import { EventDetail, Globe } from "@/widgets/globe";
import { ValueScale } from "@/widgets/legend";
import { Timeline } from "@/widgets/timeline";
import { Play } from "lucide-react";
import { useDashboardView } from "../lib/use-dashboard-view";
import { useReplay } from "../lib/use-replay";
import { MobilePanel } from "./mobile-panel";
import { RightSidebar } from "./right-sidebar";

interface DashboardContentProps {
  dataset: GeoDataset;
}

export function DashboardContent({ dataset }: DashboardContentProps) {
  const t = useT();
  const isMobile = useIsMobile();
  const rightOpen = useUiStore((state) => state.rightOpen);
  const hiddenLayers = useUiStore((state) => state.hiddenLayers);
  const { select } = useViewActions();

  const { events, now, origin, sinceMs, untilMs, visible, selectedEvent, selection } =
    useDashboardView(dataset);
  const { sequence, hasSequence, replayActive, playSequence, rippleWindowMs, tsunamiWindowMs } =
    useReplay(dataset, selectedEvent, events);
  const selectedId = selectedEvent?.id ?? null;

  return (
    <div className="relative h-full w-full">
      <ErrorBoundary
        fallback={(retry) => (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-center">
            <p className="text-sm text-subtle">{t.map.error}</p>
            <button
              type="button"
              onClick={retry}
              className="rounded-lg border border-line bg-surface-2 px-4 py-2 text-sm text-fg transition hover:border-line-strong"
            >
              {t.map.retry}
            </button>
          </div>
        )}
      >
        <Globe
          dataset={dataset}
          events={visible}
          selectedEvent={selectedEvent}
          selection={selection}
          origin={origin}
          hiddenLayers={hiddenLayers}
          replayActive={replayActive}
          replaySequence={sequence}
          replayMain={selectedEvent}
          rippleWindowMs={rippleWindowMs}
          tsunamiWindowMs={tsunamiWindowMs}
          onSelect={select}
        />
      </ErrorBoundary>
      <ValueScale
        dataset={dataset}
        className={cn(
          "absolute top-4 right-4 z-10 transition-[right] duration-200",
          rightOpen && "md:right-[376px]",
        )}
      />
      {!isMobile && selectedEvent && hasSequence && !replayActive && (
        <button
          type="button"
          onClick={playSequence}
          className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/80 px-3 py-2 text-xs text-subtle backdrop-blur transition-all duration-200 hover:text-fg max-md:hidden md:group-data-[left-open=true]/shell:left-[316px]"
        >
          <Play className="size-3.5" />
          {t.event.playSeries} ({sequence.length})
        </button>
      )}
      {replayActive && <Timeline dataset={dataset} sequence={sequence} rightOpen={rightOpen} />}
      {!isMobile && selectedEvent && (
        <div
          className={cn(
            "absolute bottom-4 right-4 z-10 max-h-[60vh] w-[340px] max-w-[calc(100%-2rem)] overflow-y-auto rounded-xl border border-line bg-surface/85 px-4 py-3 backdrop-blur-md transition-[right] duration-200 max-md:hidden",
            rightOpen && "md:right-[376px]",
          )}
        >
          <EventDetail
            dataset={dataset}
            event={selectedEvent}
            now={now}
            origin={origin}
            onClose={() => select(null)}
          />
        </div>
      )}
      {isMobile ? (
        <MobilePanel
          dataset={dataset}
          visible={visible}
          selectedEvent={selectedEvent}
          selectedId={selectedId}
          origin={origin}
          sinceMs={sinceMs}
          untilMs={untilMs}
          now={now}
          hasSequence={hasSequence}
          sequenceLength={sequence.length}
          onPlaySequence={playSequence}
          onSelect={select}
        />
      ) : (
        <RightSidebar
          dataset={dataset}
          visible={visible}
          selectedId={selectedId}
          origin={origin}
          sinceMs={sinceMs}
          untilMs={untilMs}
          onSelect={select}
        />
      )}
    </div>
  );
}
