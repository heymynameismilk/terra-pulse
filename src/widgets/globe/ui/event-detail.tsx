import type { GeoDataset, GeoEvent, LonLat } from "@/shared/geo";
import { colorForValue, haversineKm, rgbCss } from "@/shared/geo";
import { useT } from "@/shared/i18n";
import { formatCoords, formatDistance, formatRelative, useCopy } from "@/shared/lib";
import { Field } from "@/shared/ui";
import { Check, Copy, Share2, X } from "lucide-react";
import { CompassArrow } from "./compass-arrow";
import { EventArticleCard } from "./event-article-card";

interface EventDetailProps {
  dataset: GeoDataset;
  event: GeoEvent;
  now: number;
  origin: LonLat | null;
  onClose: () => void;
}

const BADGE_TONE: Record<"warning" | "critical", string> = {
  warning: "bg-warning/20 text-warning",
  critical: "bg-critical/20 text-critical",
};

export function EventDetail({ dataset, event, now, origin, onClose }: EventDetailProps) {
  const t = useT();
  const [lon, lat] = event.coordinates;
  const link = useCopy();
  const coords = useCopy();
  const distance = origin ? haversineKm(origin, event.coordinates) : null;
  const color = rgbCss(colorForValue(event.value, dataset.value.legend));
  const coordsText = formatCoords(lat, lon);
  const [latLine, lonLine] = coordsText.split(", ");
  const cls = dataset.value.classify?.(event.value);
  const model = dataset.buildDetail?.(event);
  const temporal = dataset.temporal !== false;

  return (
    <div className="flex flex-col">
      <div className="flex items-start justify-between">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="size-3 self-center rounded-full" style={{ background: color }} />
          <span className="font-mono text-xl font-light text-fg tabular-nums">
            {dataset.value.format(event.value)}
          </span>
          {cls && <span className="text-[11px] text-muted">{cls}</span>}
          {temporal && (
            <span className="text-[11px] text-muted">· {formatRelative(event.time, now)}</span>
          )}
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
        {model?.bearing != null && <CompassArrow bearing={model.bearing} />}
        <span className="text-sm text-subtle">{event.label}</span>
      </div>

      {model?.badges && model.badges.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {model.badges.map((badge) => (
            <span
              key={badge.text}
              className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                badge.tone ? BADGE_TONE[badge.tone] : "bg-surface-2 text-subtle"
              }`}
            >
              {badge.text}
            </span>
          ))}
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
        {model?.fields.map((field) => (
          <Field key={field.label} label={field.label} value={field.value} hint={field.hint} />
        ))}
        {distance !== null && <Field label={t.detail.fromPoint} value={formatDistance(distance)} />}
      </div>

      {dataset.loadArticle && <EventArticleCard dataset={dataset} event={event} />}
    </div>
  );
}
