import { useLiveFeed } from "@/features/live-feed";
import { useSelection } from "@/features/selection-detail";
import {
  PLAYBACK_SECONDS,
  RIPPLE_PLAY_SECONDS,
  TSUNAMI_PLAY_SECONDS,
  usePlaybackStore,
  useReplayDriver,
} from "@/features/timeline-replay";
import { LIVE_ANIM_WINDOW_MS } from "@/shared/config";
import type { GeoDataset } from "@/shared/geo";
import { useT } from "@/shared/i18n";
import { cn, useIsMobile, useNow } from "@/shared/lib";
import { WINDOW_MS, useOrigin, useView, useViewActions } from "@/shared/router";
import { ErrorBoundary } from "@/shared/ui";
import { EventDetail, Globe } from "@/widgets/globe";
import { MagnitudeScale } from "@/widgets/legend";
import { Timeline } from "@/widgets/timeline";
import { Play } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { sortEvents } from "../lib/sort-events";
import { MobilePanel } from "./mobile-panel";
import { RightSidebar } from "./right-sidebar";

interface DashboardContentProps {
  dataset: GeoDataset;
  rightOpen: boolean;
  setRightOpen: (open: boolean) => void;
  hiddenLayers: Set<string>;
  setHiddenLayers: (next: Set<string>) => void;
  availableLayers: Set<string>;
  setAvailableLayers: (next: Set<string>) => void;
}

export function DashboardContent({
  dataset,
  rightOpen,
  setRightOpen,
  hiddenLayers,
  setHiddenLayers,
  availableLayers,
  setAvailableLayers,
}: DashboardContentProps) {
  const { events } = useLiveFeed(dataset);
  const t = useT();
  const isMobile = useIsMobile();
  const view = useView();
  const { minValue, sort, selected, from, to, window } = view;
  const { select } = useViewActions();
  const origin = useOrigin();
  const now = useNow(60_000);

  const temporal = dataset.temporal !== false;
  const custom = from !== undefined && to !== undefined;
  const sinceMs = custom ? from : now - WINDOW_MS[window];
  const untilMs = custom ? to : now;

  const effectiveSort = temporal ? sort : sort === "newest" ? "strongest" : sort;
  const visible = sortEvents(
    events.filter(
      (event) =>
        event.value >= minValue && (!temporal || (event.time >= sinceMs && event.time <= untilMs)),
    ),
    effectiveSort,
    origin,
  );
  const selectedEvent = selected ? (events.find((event) => event.id === selected) ?? null) : null;
  const selection = useSelection(dataset, selectedEvent);

  const hasContours = ((selection as { features?: unknown[] } | null)?.features?.length ?? 0) > 0;
  const availableKey = useMemo(() => {
    const ids: string[] = ["plates"];
    if (hasContours) ids.push("shakemap");
    if (
      visible.some((e) => now - e.time >= 0 && now - e.time < LIVE_ANIM_WINDOW_MS && e.value >= 3.5)
    )
      ids.push("shockwave");
    return ids.join(",");
  }, [visible, now, hasContours]);

  useEffect(() => {
    setAvailableLayers(new Set(availableKey ? availableKey.split(",") : []));
  }, [availableKey, setAvailableLayers]);

  const lastSelected = useRef<string | null>(null);
  useEffect(() => {
    const id = selectedEvent?.id ?? null;
    if (id && id !== lastSelected.current) setRightOpen(true);
    lastSelected.current = id;
  }, [selectedEvent, setRightOpen]);

  const sequence = useMemo(
    () =>
      selectedEvent && dataset.buildReplaySequence
        ? dataset.buildReplaySequence(selectedEvent, events)
        : [],
    [selectedEvent, events, dataset],
  );
  const hasSequence = sequence.length > 1;
  const seqStart = sequence[0]?.time ?? 0;
  const seqEnd = sequence.at(-1)?.time ?? 0;

  const open = usePlaybackStore((state) => state.open);
  const close = usePlaybackStore((state) => state.close);
  const active = usePlaybackStore((state) => state.active);
  useReplayDriver();

  const dataSpan = Math.max(seqEnd - seqStart, 1);
  const rippleWindowMs = (dataSpan / PLAYBACK_SECONDS) * RIPPLE_PLAY_SECONDS;
  const tsunamiWindowMs = (dataSpan / PLAYBACK_SECONDS) * TSUNAMI_PLAY_SECONDS;
  const lastIsTsunami = sequence.at(-1)?.properties.tsunami === 1;
  const playbackEnd = seqEnd + (lastIsTsunami ? tsunamiWindowMs : rippleWindowMs);

  const replayResetId = useRef<string | null>(null);
  useEffect(() => {
    const id = selectedEvent?.id ?? null;
    if (id !== replayResetId.current) {
      replayResetId.current = id;
      close();
    }
  }, [selectedEvent, close]);

  const playSequence = () => open(seqStart, playbackEnd);
  const replayActive = active && hasSequence;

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
      <MagnitudeScale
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
          selectedId={selected ?? null}
          origin={origin}
          sinceMs={sinceMs}
          untilMs={untilMs}
          now={now}
          hiddenLayers={hiddenLayers}
          setHiddenLayers={setHiddenLayers}
          availableLayers={availableLayers}
          hasSequence={hasSequence}
          sequenceLength={sequence.length}
          onPlaySequence={playSequence}
          onSelect={select}
        />
      ) : (
        <RightSidebar
          open={rightOpen}
          onToggle={() => setRightOpen(!rightOpen)}
          dataset={dataset}
          visible={visible}
          selectedId={selected ?? null}
          origin={origin}
          sinceMs={sinceMs}
          untilMs={untilMs}
          onSelect={select}
        />
      )}
    </div>
  );
}
