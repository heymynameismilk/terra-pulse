import { useEffect } from "react";
import { usePlaybackStore } from "./playback-store";

export function useReplayDriver(): void {
  const playing = usePlaybackStore((state) => state.playing);
  const advance = usePlaybackStore((state) => state.advance);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const loop = (time: number) => {
      advance((time - last) / 1000);
      last = time;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, advance]);
}
