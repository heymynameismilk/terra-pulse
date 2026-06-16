export function Field({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] uppercase tracking-wide text-muted" title={hint}>
        {label}
      </span>
      <span className="font-mono text-xs text-fg tabular-nums">{value}</span>
    </div>
  );
}
