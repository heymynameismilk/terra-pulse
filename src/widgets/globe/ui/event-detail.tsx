import { magTypeInfo } from "@/entities/earthquakes";
import type { GeoDataset, GeoEvent, LonLat } from "@/shared/geo";
import { colorForValue, haversineKm, rgbCss } from "@/shared/geo";
import { useT } from "@/shared/i18n";
import { formatCoords, formatDistance, formatLocal, formatRelative, useCopy } from "@/shared/lib";
import { Field, Tooltip } from "@/shared/ui";
import { Check, Copy, Info, Share2, X } from "lucide-react";
import {
  ALERT_STYLE,
  bearingFromLabel,
  depthOf,
  mmiDescriptor,
  numberProp,
  stringProp,
} from "../lib/event-props";
import { CompassArrow } from "./compass-arrow";
import { EventArticleCard } from "./event-article-card";

interface EventDetailProps {
  dataset: GeoDataset;
  event: GeoEvent;
  now: number;
  origin: LonLat | null;
  onClose: () => void;
}

export function EventDetail({ dataset, event, now, origin, onClose }: EventDetailProps) {
  const t = useT();
  const [lon, lat] = event.coordinates;
  const link = useCopy();
  const coords = useCopy();
  const distance = origin ? haversineKm(origin, event.coordinates) : null;
  const depth = depthOf(event);
  const color = rgbCss(colorForValue(event.value, dataset.legend));
  const coordsText = formatCoords(lat, lon);
  const [latLine, lonLine] = coordsText.split(", ");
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
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="size-3 self-center rounded-full" style={{ background: color }} />
          <span className="font-mono text-xl font-light text-fg tabular-nums">
            {dataset.formatValue(event.value)}
          </span>
          {magClass && (
            <span className="text-[11px] text-muted">
              {t.mag.classes[magClass as keyof typeof t.mag.classes]}
            </span>
          )}
          <span className="text-[11px] text-muted">· {formatRelative(event.time, now)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => link.copy(window.location.href)}
            className="text-muted transition hover:text-fg"
            aria-label={t.detail.share}
            title={link.copied ? t.detail.linkCopied : t.detail.copyLink}
          >
            {link.copied ? <Check className="size-4 text-accent" /> : <Share2 className="size-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-muted transition hover:text-fg"
            aria-label={t.detail.deselect}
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
              title={t.detail.pagerTitle}
            >
              PAGER · {t.pager[alertKey as keyof typeof t.pager]}
            </span>
          )}
          {tsunami && (
            <span className="rounded-full bg-critical/20 px-2 py-0.5 text-[10px] font-medium text-critical">
              {t.detail.tsunami}
            </span>
          )}
        </div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5">
        <div className="flex flex-col gap-0.5">
          <span className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-muted">
            {t.detail.coordinates}
            <button
              type="button"
              onClick={() => coords.copy(coordsText)}
              aria-label={t.detail.copyCoords}
              title={coords.copied ? t.detail.copied : t.detail.copyCoords}
              className="text-muted transition hover:text-fg"
            >
              {coords.copied ? (
                <Check className="size-3 text-accent" />
              ) : (
                <Copy className="size-3" />
              )}
            </button>
          </span>
          <span className="font-mono text-xs text-fg leading-tight tabular-nums">
            {latLine}
            <br />
            {lonLine}
          </span>
        </div>
        {depth !== null && <Field label={t.detail.depth} value={`${depth.toFixed(0)} км`} />}
        {magType && (
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] uppercase tracking-wide text-muted">
              {t.detail.magType}
            </span>
            <Tooltip
              side="top"
              label={
                <div className="max-w-[220px] space-y-1">
                  <p className="text-fg">
                    {t.mag.types[magType.toLowerCase() as keyof typeof t.mag.types] ??
                      `${t.detail.magTypeCode}: ${magType}`}
                  </p>
                  <p className="text-muted">{t.detail.otherTypes}</p>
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
            label={t.detail.intensity}
            value={`MMI ${mmi.toFixed(0)} · ${t.mmi[mmiDescriptor(mmi) as keyof typeof t.mmi]}`}
            hint={t.detail.intensityHint}
          />
        )}
        {felt !== null && (
          <Field label={t.detail.felt} value={String(felt)} hint={t.detail.feltHint} />
        )}
        <Field label={t.detail.localTime} value={formatLocal(event.time)} />
        {distance !== null && <Field label={t.detail.fromPoint} value={formatDistance(distance)} />}
      </div>

      {dataset.loadArticle && <EventArticleCard dataset={dataset} event={event} />}
    </div>
  );
}
