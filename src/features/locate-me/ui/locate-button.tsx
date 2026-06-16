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

  const [error, locate, pending] = useActionState<string | null>(async () => {
    if (!navigator.geolocation) return "Геолокация недоступна";
    try {
      const position = await requestPosition();
      setPlace({
        name: "Моё местоположение",
        lat: position.coords.latitude,
        lon: position.coords.longitude,
      });
      return null;
    } catch {
      return "Не удалось определить местоположение";
    }
  }, null);

  const label = pending ? "Определяем…" : (error ?? "Найти меня");

  return (
    <form action={locate}>
      <Tooltip label={label} side="bottom">
        <button
          type="submit"
          disabled={pending}
          aria-label="Найти меня"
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
