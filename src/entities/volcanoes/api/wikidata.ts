import type { BackfillParams, EventArticle, GeoEvent } from "@/shared/geo";

const ENDPOINT = "https://query.wikidata.org/sparql";

const QUERY = `SELECT ?item ?itemLabel ?coord ?elev ?sitelinks ?en ?ru WHERE {
  ?item wdt:P31 wd:Q8072 ;
        wdt:P625 ?coord ;
        wikibase:sitelinks ?sitelinks .
  OPTIONAL { ?item wdt:P2044 ?elev. }
  OPTIONAL { ?enArt schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?en. }
  OPTIONAL { ?ruArt schema:about ?item ; schema:isPartOf <https://ru.wikipedia.org/> ; schema:name ?ru. }
  FILTER(?sitelinks >= 8)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "ru,en". }
}
ORDER BY DESC(?sitelinks)
LIMIT 2500`;

interface Cell {
  value: string;
}

interface Binding {
  item: Cell;
  itemLabel: Cell;
  coord: Cell;
  elev?: Cell;
  sitelinks: Cell;
  en?: Cell;
  ru?: Cell;
}

function parsePoint(wkt: string): [number, number] | null {
  const match = /Point\(([-\d.eE]+) ([-\d.eE]+)\)/.exec(wkt);
  if (!match) return null;
  const lon = Number(match[1]);
  const lat = Number(match[2]);
  return Number.isFinite(lon) && Number.isFinite(lat) ? [lon, lat] : null;
}

export async function loadVolcanoes({ signal }: BackfillParams): Promise<GeoEvent[]> {
  const url = `${ENDPOINT}?format=json&query=${encodeURIComponent(QUERY)}`;
  const response = await fetch(url, {
    signal,
    headers: { Accept: "application/sparql-results+json" },
  });
  if (!response.ok) throw new Error(`Wikidata ${response.status}`);
  const json = (await response.json()) as { results: { bindings: Binding[] } };

  const now = Date.now();
  const events: GeoEvent[] = [];
  const seen = new Set<string>();
  for (const row of json.results.bindings) {
    const coordinates = parsePoint(row.coord.value);
    if (!coordinates) continue;
    const id = row.item.value.split("/").pop();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const elevation = row.elev ? Number(row.elev.value) : null;
    events.push({
      id,
      coordinates,
      time: now,
      value: elevation && elevation > 0 ? elevation / 1000 : 0,
      label: row.itemLabel.value,
      properties: {
        sitelinks: Number(row.sitelinks.value),
        elevation,
        enTitle: row.en?.value ?? null,
        ruTitle: row.ru?.value ?? null,
      },
    });
  }
  return events;
}

export async function loadVolcanoArticle(
  event: GeoEvent,
  locale: string,
  signal?: AbortSignal,
): Promise<EventArticle | null> {
  const enTitle = event.properties.enTitle as string | null;
  const ruTitle = event.properties.ruTitle as string | null;

  let host: string;
  let title: string;
  if (locale === "ru" && ruTitle) {
    host = "ru";
    title = ruTitle;
  } else if (enTitle) {
    host = "en";
    title = enTitle;
  } else if (ruTitle) {
    host = "ru";
    title = ruTitle;
  } else {
    return null;
  }

  const response = await fetch(
    `https://${host}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
    { signal },
  );
  if (!response.ok) return null;
  const json = (await response.json()) as {
    title: string;
    extract: string;
    thumbnail?: { source: string };
    content_urls?: { desktop?: { page?: string } };
  };
  if (!json.extract) return null;
  return {
    title: json.title,
    extract: json.extract,
    url: json.content_urls?.desktop?.page ?? `https://${host}.wikipedia.org/wiki/${title}`,
    thumbnail: json.thumbnail?.source,
  };
}
