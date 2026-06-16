# Terra Pulse

Интерактивный 3D-глобус сейсмической активности: землетрясения в реальном времени, детальная
карточка события, таймлайн-реплей серии афтершоков и волн. Тёмная тема, RU-интерфейс.

## Стек
React 19 (+ React Compiler) · TypeScript · Vite · deck.gl + MapLibre (globe-проекция) ·
TanStack Query/Router/Virtual · Zustand · Tailwind v4 · Biome · Vitest + Playwright.
Архитектура — Feature-Sliced Design (проверяется `steiger`).

## Запуск
```bash
pnpm install
pnpm dev          # http://localhost:5173
```

## Скрипты
| Команда | Назначение |
| --- | --- |
| `pnpm dev` | дев-сервер |
| `pnpm build` | `tsc -b` + продакшн-сборка |
| `pnpm preview` | предпросмотр сборки |
| `pnpm typecheck` | типы (`tsc -b --noEmit`) |
| `pnpm lint` / `pnpm lint:fix` | Biome |
| `pnpm arch` | проверка FSD-границ (steiger) |
| `pnpm test` | юнит-тесты (Vitest) |
| `pnpm e2e` | смоук-тесты (Playwright) |

## Архитектура данных
Слои изолированы по FSD: `app → pages → widgets → features → entities → shared`.
Ключевой шов — интерфейс **`GeoDataset`** (`src/shared/geo/types.ts`): любой источник данных
реализует загрузку (`loadBackfill`/`subscribe`), отрисовку (`buildLayers`), статистику
(`buildStats`), легенду и опционально детали/реплей. UI-компоненты dataset-агностичны.

Добавить новый датасет: реализовать `GeoDataset` (пример — `src/entities/earthquakes/model/dataset.ts`)
и зарегистрировать в `src/shared/registry`.

## Деплой
Vercel (Vite-пресет: автосборка `pnpm build` + SPA-fallback). Прод-переменные — см. `.env.example`.

## Источники
USGS · EMSC (seismic portal) · ShakeMap (MMI) · геокодинг Open-Meteo · тайлы CARTO · MapLibre.
