import { Spinner } from "./spinner";

export function CenteredSpinner({ label }: { label?: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-sm text-muted">
      <Spinner />
      {label && <span>{label}</span>}
    </div>
  );
}
