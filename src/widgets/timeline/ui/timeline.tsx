import { usePlaybackStore } from "@/features/timeline-replay";
import type { GeoDataset, GeoEvent } from "@/shared/geo";
import { useT } from "@/shared/i18n";
import { cn, formatLocal } from "@/shared/lib";
import { Pause, Play, SkipBack, X } from "lucide-react";
import { SpeedControl } from "./speed-control";
import { TimelineTrack } from "./timeline-track";

interface TimelineProps {
  dataset: GeoDataset;
  sequence: GeoEvent[];
  rightOpen: boolean;
}

export function Timeline({ dataset, sequence, rightOpen }: TimelineProps) {
  const t = useT();
  const active = usePlaybackStore((state) => state.active);
  const playing = usePlaybackStore((state) => state.playing);
  const playheadMs = usePlaybackStore((state) => state.playheadMs);
  const startMs = usePlaybackStore((state) => state.startMs);
  const endMs = usePlaybackStore((state) => state.endMs);
  const toggle = usePlaybackStore((state) => state.toggle);
  const restart = usePlaybackStore((state) => state.restart);
  const seek = usePlaybackStore((state) => state.seek);
  const close = usePlaybackStore((state) => state.close);

  if (!active) return null;

  const Icon = playing ? Pause : Play;

  return (
    <div
      className={cn(
        "absolute bottom-4 left-4 right-4 z-20 flex items-center gap-2.5 rounded-xl border border-line bg-surface/80 px-2.5 py-1.5 backdrop-blur-md transition-all duration-300 max-md:bottom-[calc(var(--nav-h)+0.5rem)] md:group-data-[left-open=true]/shell:left-[316px]",
        rightOpen ? "md:right-[732px]" : "md:right-[372px]",
      )}
    >
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? t.timeline.pause : t.timeline.play}
        className="shrink-0 rounded-md p-1.5 text-fg transition hover:bg-surface-2"
      >
        <Icon className="size-4" />
      </button>
      <button
        type="button"
        onClick={restart}
        aria-label={t.timeline.restart}
        className="shrink-0 rounded-md p-1.5 text-muted transition hover:bg-surface-2 hover:text-fg"
      >
        <SkipBack className="size-4" />
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-muted tabular-nums">
            {formatLocal(playheadMs)}
          </span>
          <div className="flex items-center gap-1">
            <SpeedControl />
            <button
              type="button"
              onClick={close}
              aria-label={t.timeline.close}
              className="rounded-md p-1 text-muted transition hover:bg-surface-2 hover:text-fg"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </div>
        <TimelineTrack
          dataset={dataset}
          sequence={sequence}
          startMs={startMs}
          endMs={endMs}
          playheadMs={playheadMs}
          onSeek={seek}
        />
      </div>
    </div>
  );
}
