import type { GeoDataset, GeoEvent } from "@/shared/geo";
import { useLocale, useT } from "@/shared/i18n";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";

export function EventArticleCard({ dataset, event }: { dataset: GeoDataset; event: GeoEvent }) {
  const locale = useLocale((state) => state.locale);
  const t = useT();
  const { data, isLoading } = useQuery({
    queryKey: ["article", dataset.id, event.id, locale],
    queryFn: ({ signal }) => dataset.loadArticle?.(event, locale, signal) ?? null,
    enabled: Boolean(dataset.loadArticle),
    staleTime: Number.POSITIVE_INFINITY,
  });

  if (isLoading) {
    return (
      <div className="mt-3 flex animate-pulse gap-3 rounded-lg border border-line bg-surface-2/40 p-2.5">
        <div className="size-16 shrink-0 rounded-md bg-line/60" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-1">
          <div className="h-2 w-full rounded bg-line/60" />
          <div className="h-2 w-4/5 rounded bg-line/60" />
          <div className="h-2 w-2/3 rounded bg-line/60" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <a
      href={data.url}
      target="_blank"
      rel="noreferrer"
      className="mt-3 flex gap-3 rounded-lg border border-line bg-surface-2/40 p-2.5 transition hover:border-line-strong"
    >
      {data.thumbnail && (
        <img
          src={data.thumbnail}
          alt=""
          className="size-16 shrink-0 rounded-md object-cover"
          loading="lazy"
        />
      )}
      <span className="flex min-w-0 flex-col gap-1">
        <span className="line-clamp-3 text-[11px] leading-snug text-subtle">{data.extract}</span>
        <span className="inline-flex items-center gap-1 text-[11px] text-accent">
          {t.detail.readMore}
          <ExternalLink className="size-3" />
        </span>
      </span>
    </a>
  );
}
