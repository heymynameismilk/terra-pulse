import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { Globe, List, SlidersHorizontal } from "lucide-react";

interface BottomNavProps {
  leftOpen: boolean;
  rightOpen: boolean;
  onMap: () => void;
  onFilters: () => void;
  onFeed: () => void;
}

const ITEM = "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] transition";

export function BottomNav({ leftOpen, rightOpen, onMap, onFilters, onFeed }: BottomNavProps) {
  const t = useT();
  const mapActive = !leftOpen && !rightOpen;
  return (
    <nav className="absolute inset-x-0 bottom-0 z-30 flex border-line border-t bg-surface/95 backdrop-blur-md md:hidden">
      <button
        type="button"
        onClick={onMap}
        className={cn(ITEM, mapActive ? "text-accent" : "text-muted")}
      >
        <Globe className="size-5" />
        {t.nav.map}
      </button>
      <button
        type="button"
        onClick={onFilters}
        className={cn(ITEM, leftOpen ? "text-accent" : "text-muted")}
      >
        <SlidersHorizontal className="size-5" />
        {t.nav.filters}
      </button>
      <button
        type="button"
        onClick={onFeed}
        className={cn(ITEM, rightOpen ? "text-accent" : "text-muted")}
      >
        <List className="size-5" />
        {t.nav.feed}
      </button>
    </nav>
  );
}
