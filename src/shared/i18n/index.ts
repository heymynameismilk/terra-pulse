import { create } from "zustand";
import { en } from "./en";
import { type Dict, ru } from "./ru";

export type Locale = "ru" | "en";

const DICTS: Record<Locale, Dict> = { ru, en };

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

export const useLocale = create<LocaleState>((set) => ({
  locale: "ru",
  setLocale: (locale) => {
    document.documentElement.lang = locale;
    set({ locale });
  },
}));

export function useT(): Dict {
  return DICTS[useLocale((state) => state.locale)];
}

// Non-hook dictionary access for domain code that composes strings outside React
// (call it from a component that subscribes to the locale so it re-renders).
export function dict(locale: Locale): Dict {
  return DICTS[locale];
}

export type { Dict };
