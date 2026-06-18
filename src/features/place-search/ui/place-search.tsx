import { type Place, PlaceLabel, placeSearchQuery } from "@/entities/places";
import { useT } from "@/shared/i18n";
import { useDebouncedValue } from "@/shared/lib";
import { useView, useViewActions } from "@/shared/router";
import { useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { useState } from "react";

export function PlaceSearch() {
  const { place } = useView();
  const { setPlace } = useViewActions();
  const t = useT();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const debounced = useDebouncedValue(query);
  const { data: results = [], isFetching } = useQuery(placeSearchQuery(debounced));

  const choose = (option: Place) => {
    setPlace({ name: option.name, lat: option.latitude, lon: option.longitude });
    setQuery("");
    setOpen(false);
  };

  const showList = open && query.trim().length >= 2;

  return (
    <div className="relative w-full">
      {open && (
        <button
          type="button"
          aria-hidden
          tabIndex={-1}
          className="fixed inset-0 z-20 cursor-default"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="relative z-30 flex h-9 items-center gap-2 rounded-xl border border-line bg-surface-2 px-3">
        <Search className="size-4 shrink-0 text-muted" />
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={place ?? t.header.search}
          className="w-full bg-transparent text-sm text-fg placeholder:text-muted focus:outline-none"
        />
        {place && (
          <button
            type="button"
            onClick={() => setPlace(null)}
            className="shrink-0 text-muted transition hover:text-fg"
            aria-label={t.search.clear}
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {showList && (
        <ul className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-line bg-surface shadow-2xl">
          {isFetching && results.length === 0 && (
            <li className="px-3 py-2.5 text-sm text-muted">{t.search.searching}</li>
          )}
          {results.map((option) => (
            <li key={option.id}>
              <button
                type="button"
                onClick={() => choose(option)}
                className="flex w-full items-center px-3 py-2.5 text-left transition hover:bg-surface-2"
              >
                <PlaceLabel place={option} />
              </button>
            </li>
          ))}
          {!isFetching && results.length === 0 && (
            <li className="px-3 py-2.5 text-sm text-muted">{t.search.empty}</li>
          )}
        </ul>
      )}
    </div>
  );
}
