import type { LonLat } from "@/shared/geo";
import { useT } from "@/shared/i18n";
import { type SortMode, useView, useViewActions } from "@/shared/router";

export function SortSelect({ temporal, origin }: { temporal: boolean; origin: LonLat | null }) {
  const t = useT();
  const { sort } = useView();
  const { setSort } = useViewActions();
  const value = temporal ? sort : sort === "newest" ? "strongest" : sort;

  return (
    <select
      value={value}
      onChange={(event) => setSort(event.target.value as SortMode)}
      className="rounded-md border border-line bg-surface-2 px-2 py-1 text-[11px] text-subtle outline-none transition hover:text-fg"
      aria-label={t.sort.aria}
    >
      {temporal && <option value="newest">{t.sort.newest}</option>}
      <option value="strongest">{t.sort.strongest}</option>
      <option value="nearest" disabled={!origin}>
        {t.sort.nearest}
      </option>
    </select>
  );
}
