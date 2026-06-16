import { create } from "zustand";

export const PLAYBACK_SECONDS = 20;
export const RIPPLE_PLAY_SECONDS = 1.6;
export const TSUNAMI_PLAY_SECONDS = 4;

const MIN_SPAN_MS = 60_000;

interface PlaybackState {
  active: boolean;
  playing: boolean;
  startMs: number;
  endMs: number;
  playheadMs: number;
  speed: number;
  realtime: boolean;
  open: (startMs: number, endMs: number) => void;
  close: () => void;
  toggle: () => void;
  restart: () => void;
  seek: (ms: number) => void;
  setSpeed: (speed: number) => void;
  setRealtime: (realtime: boolean) => void;
  advance: (realDtSec: number) => void;
}

export const usePlaybackStore = create<PlaybackState>((set, get) => ({
  active: false,
  playing: false,
  startMs: 0,
  endMs: 0,
  playheadMs: 0,
  speed: 0.1,
  realtime: false,
  open: (startMs, endMs) => {
    const end = Math.max(endMs, startMs + MIN_SPAN_MS);
    set({ active: true, playing: false, startMs, endMs: end, playheadMs: end });
  },
  close: () => set({ active: false, playing: false }),
  toggle: () => {
    const { playing, playheadMs, endMs, startMs } = get();
    if (playing) {
      set({ playing: false });
      return;
    }
    set({ playing: true, playheadMs: playheadMs >= endMs ? startMs : playheadMs });
  },
  restart: () => set({ playheadMs: get().startMs, playing: true }),
  seek: (ms) => {
    const { startMs, endMs } = get();
    set({ playheadMs: Math.min(endMs, Math.max(startMs, ms)), playing: false });
  },
  setSpeed: (speed) => set({ speed, realtime: false }),
  setRealtime: (realtime) => set({ realtime }),
  advance: (realDtSec) => {
    const { startMs, endMs, playheadMs, speed, realtime } = get();
    const step = realtime
      ? realDtSec * 1000
      : realDtSec * speed * ((endMs - startMs) / PLAYBACK_SECONDS);
    const next = playheadMs + step;
    if (next >= endMs) set({ playheadMs: endMs, playing: false });
    else set({ playheadMs: next });
  },
}));
