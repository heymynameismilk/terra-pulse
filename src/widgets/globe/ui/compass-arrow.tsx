import { ArrowUp } from "lucide-react";

export function CompassArrow({ bearing }: { bearing: number }) {
  return (
    <ArrowUp
      className="size-3 shrink-0 text-muted"
      style={{ transform: `rotate(${bearing}deg)` }}
      aria-hidden
    />
  );
}
