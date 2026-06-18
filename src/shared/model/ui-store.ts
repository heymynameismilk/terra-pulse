import { create } from "zustand";

interface UiState {
  leftOpen: boolean;
  rightOpen: boolean;
  hiddenLayers: Set<string>;
  availableLayers: Set<string>;
  setLeftOpen: (open: boolean) => void;
  setRightOpen: (open: boolean) => void;
  toggleLeft: () => void;
  toggleRight: () => void;
  setHiddenLayers: (next: Set<string>) => void;
  setAvailableLayers: (next: Set<string>) => void;
}

export const useUiStore = create<UiState>((set) => ({
  leftOpen: true,
  rightOpen: true,
  hiddenLayers: new Set(),
  availableLayers: new Set(),
  setLeftOpen: (leftOpen) => set({ leftOpen }),
  setRightOpen: (rightOpen) => set({ rightOpen }),
  toggleLeft: () => set((state) => ({ leftOpen: !state.leftOpen })),
  toggleRight: () => set((state) => ({ rightOpen: !state.rightOpen })),
  setHiddenLayers: (hiddenLayers) => set({ hiddenLayers }),
  setAvailableLayers: (availableLayers) => set({ availableLayers }),
}));
