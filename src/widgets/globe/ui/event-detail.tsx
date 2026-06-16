import { magTypeInfo } from "@/entities/earthquakes";
import type { GeoDataset, GeoEvent, LonLat } from "@/shared/geo";
import { colorForValue, haversineKm, rgbCss } from "@/shared/geo";
import { formatCoords, formatDistance, formatLocal, formatRelative } from "@/shared/lib";
import { Field, Tooltip } from "@/shared/ui";
import { Check, Info, Share2, X } from "lucide-react";
import { useState } from "react";
import {
  ALERT_STYLE,
  bearingFromLabel,
  depthOf,
  mmiDescriptor,
  numberProp,
  stringProp,
} from "../lib/event-props";
import { CompassArrow } from "./compass-arrow";

interface EventDetailProps {
  dataset: GeoDataset;
  event: GeoEvent;
  now: number;
  origin: LonLat | null;
  onClose: () => void;
}

export function EventDetail({ dataset, event, now, origin, onClose }: EventDetailProps) {
  const [lon, lat] = event.coordinates;
  const [copied, setCopied] = useState(false);
  const share = () => {
    navigator.clipboard.writeText(window.location.href).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      },
      () => undefined,
    );
  };
  const distance = origin ? haversineKm(origin, event.coordinates) : null;
  const depth = depthOf(event);
  const color = rgbCss(colorForValue(event.value, dataset.legend));
  const magType = stringProp(event, "magType");
  const magInfo = magType ? magTypeInfo(magType) : undefined;
  const magClass = dataset.classifyValue?.(event.value);
  const mmi = numberProp(event, "mmi");
  const felt = numberProp(event, "felt");
  const alertKey = stringProp(event, "alert");
  const alert = alertKey ? ALERT_STYLE[alertKey] : undefined;
  const tsunami = event.properties.tsunami === 1;
  const bearing = bearingFromLabel(event.label);

  return (
    <div className="flex flex-col">
      <div className="flex items-start justify-between">
        <div className="flex items-baseline gap-2">
          <span className="size-3 self-center rounded-full" style={{ background: color }} />
          <span className="font-mono text-xl font-light text-fg tabular-nums">
            {dataset.formatValue(event.value)}
          </span>
          {magClass && <span className="text-[11px] text-muted">{magClass}</span>}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={share}
            className="text-muted transition hover:text-fg"
            aria-label="Поделиться ссылкой"
            title={copied ? "Ссылка скопирована" : "Скопировать ссылку"}
          >
            {copied ? <Check className="size-4 text-accent" /> : <Share2 className="size-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-muted transition hover:text-fg"
            aria-label="Снять выбор"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      <div className="mt-1 flex items-center gap-1.5">
        {bearing !== null && <CompassArrow bearing={bearing} />}
        <span className="text-sm text-subtle">{event.label}</span>
      </div>

      {(alert || tsunami) && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {alert && (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${alert.className}`}
              title="Уровень тревоги USGS PAGER — оценка возможного ущерба"
            >
              PAGER · {alert.label}
            </span>
          )}
          {tsunami && (
            <span className="rounded-full bg-critical/20 px-2 py-0.5 text-[10px] font-medium text-critical">
              угроза цунами
            </span>
          )}
        </div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5">
        <Field label="Координаты" value={formatCoords(lat, lon)} />
        {depth !== null && <Field label="Глубина" value={`${depth.toFixed(0)} км`} />}
        {magType && (
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] uppercase tracking-wide text-muted">Тип магнитуды</span>
            <Tooltip
              side="top"
              label={
                <div className="max-w-[220px] space-y-1">
                  <p className="text-fg">
                    {magInfo ? magInfo.desc : `Код типа магнитуды: ${magType}`}
                  </p>
                  <p className="text-muted">Другие типы на карте: Mww, Mw, mb, ML, Ms, Md.</p>
                </div>
              }
            >
              <span className="inline-flex w-fit items-center gap-1 font-mono text-xs text-fg underline decoration-muted decoration-dotted underline-offset-2 tabular-nums">
                {magInfo ? magInfo.label : magType}
                <Info className="size-3 text-muted" />
              </span>
            </Tooltip>
          </div>
        )}
        {mmi !== null && (
          <Field
            label="Интенсивность"
            value={`MMI ${mmi.toFixed(0)} · ${mmiDescriptor(mmi)}`}
            hint="Сила сотрясений на поверхности (шкала Modified Mercalli, I–XII)"
          />
        )}
        {felt !== null && (
          <Field
            label="Отзывы"
            value={String(felt)}
            hint="Сколько людей сообщили, что почувствовали толчок"
          />
        )}
        <Field label="Местное время" value={formatLocal(event.time)} />
        {distance !== null && <Field label="От точки" value={formatDistance(distance)} />}
      </div>

      <div className="mt-2.5 text-[11px] text-muted">{formatRelative(event.time, now)}</div>
    </div>
  );
}
