import type { ConnectionStatus, GeoEvent } from "@/shared/geo";
import { create } from "zustand";

interface LiveState {
  byId: Map<string, GeoEvent>;
  status: ConnectionStatus;
  received: number;
  reset: () => void;
  pushMany: (events: GeoEvent[]) => void;
  setStatus: (status: ConnectionStatus) => void;
}

export const useLiveStore = create<LiveState>((set) => ({
  byId: new Map(),
  status: "idle",
  received: 0,
  reset: () => set({ byId: new Map(), status: "idle", received: 0 }),
  pushMany: (events) =>
    set((state) => {
      if (events.length === 0) return state;
      const byId = new Map(state.byId);
      for (const event of events) byId.set(event.id, event);
      return { byId, received: state.received + events.length };
    }),
  setStatus: (status) => set({ status }),
}));
