import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";

export function Spinner({ className }: { className?: string }) {
  const t = useT();
  return (
    <span
      className={cn(
        "inline-block size-4 animate-spin rounded-full border-2 border-line border-t-accent",
        className,
      )}
      role="status"
      aria-label={t.loading.label}
    />
  );
}
