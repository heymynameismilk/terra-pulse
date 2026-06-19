import {
  PLAYBACK_SECONDS,
  RIPPLE_PLAY_SECONDS,
  TSUNAMI_PLAY_SECONDS,
  usePlaybackStore,
  useReplayDriver,
} from "@/features/timeline-replay";
import type { GeoDataset, GeoEvent } from "@/shared/geo";
import { useEffect, useMemo, useRef } from "react";

export function useReplay(dataset: GeoDataset, selectedEvent: GeoEvent | null, events: GeoEvent[]) {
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

  return { sequence, hasSequence, replayActive, playSequence, rippleWindowMs, tsunamiWindowMs };
}
