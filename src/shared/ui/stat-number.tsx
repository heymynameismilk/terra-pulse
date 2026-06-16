import { cn } from "@/shared/lib";

type Tone = "default" | "positive" | "warning" | "critical";

const TONE: Record<Tone, string> = {
  default: "text-fg",
  positive: "text-positive",
  warning: "text-warning",
  critical: "text-critical",
};

interface StatNumberProps {
  value: string;
  unit?: string;
  tone?: Tone;
  className?: string;
}

export function StatNumber({ value, unit, tone = "default", className }: StatNumberProps) {
  return (
    <div className={cn("flex items-baseline gap-1.5", className)}>
      <span className={cn("font-mono text-5xl font-light tracking-tight tabular-nums", TONE[tone])}>
        {value}
      </span>
      {unit && <span className="text-lg font-light text-muted">{unit}</span>}
    </div>
  );
}
