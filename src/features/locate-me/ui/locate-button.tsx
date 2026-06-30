import { useT } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { useViewActions } from "@/shared/router";
import { Spinner, Tooltip } from "@/shared/ui";
import { Crosshair } from "lucide-react";
import { useActionState } from "react";

function requestPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000 });
  });
}

export function LocateButton() {
  const { setPlace } = useViewActions();
  const t = useT();

  const [error, locate, pending] = useActionState<string | null>(async () => {
    if (!navigator.geolocation) return t.locate.unavailable;
    try {
      const position = await requestPosition();
      setPlace({
        name: t.locate.myLocation,
        lat: position.coords.latitude,
        lon: position.coords.longitude,
      });
      return null;
    } catch {
      return t.locate.failed;
    }
  }, null);

  const label = pending ? t.locate.locating : (error ?? t.locate.find);

  return (
    <form action={locate}>
      <Tooltip label={label} side="bottom">
        <button
          type="submit"
          disabled={pending}
          aria-label={t.locate.find}
          className={cn(
            "flex size-9 items-center justify-center rounded-xl border border-line bg-surface-2 text-subtle transition hover:text-fg disabled:opacity-60",
            error && "text-critical",
          )}
        >
          {pending ? <Spinner className="size-4" /> : <Crosshair className="size-4" />}
        </button>
      </Tooltip>
    </form>
  );
}
