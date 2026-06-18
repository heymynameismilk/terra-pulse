import { useLocale } from "@/shared/i18n";
import { Tooltip } from "@/shared/ui";

export function LocaleSwitch() {
  const locale = useLocale((state) => state.locale);
  const setLocale = useLocale((state) => state.setLocale);
  const next = locale === "ru" ? "en" : "ru";

  return (
    <Tooltip label={next === "en" ? "Switch to English" : "Переключить на русский"} side="bottom">
      <button
        type="button"
        onClick={() => setLocale(next)}
        aria-label={next === "en" ? "Switch to English" : "Переключить на русский"}
        className="flex size-9 items-center justify-center rounded-xl border border-line bg-surface-2 font-mono text-xs font-medium uppercase text-subtle transition hover:text-fg"
      >
        {locale}
      </button>
    </Tooltip>
  );
}
