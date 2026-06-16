import type { ConnectionStatus } from "@/shared/geo";
import { cn } from "@/shared/lib";

const STATUS_COLOR: Record<ConnectionStatus, string> = {
  idle: "bg-muted",
  connecting: "bg-warning",
  open: "bg-positive",
  reconnecting: "bg-warning",
  closed: "bg-critical",
};

const STATUS_LABEL: Record<ConnectionStatus, string> = {
  idle: "ожидание",
  connecting: "подключение",
  open: "в эфире",
  reconnecting: "переподключение",
  closed: "отключено",
};

export function ConnDot({ status }: { status: ConnectionStatus }) {
  const alive = status === "open" || status === "connecting";
  return (
    <span className="relative inline-flex h-2 w-2">
      {alive && (
        <span
          className={cn(
            "absolute inline-flex h-full w-full animate-ping rounded-full opacity-60",
            STATUS_COLOR[status],
          )}
        />
      )}
      <span className={cn("relative inline-flex h-2 w-2 rounded-full", STATUS_COLOR[status])} />
    </span>
  );
}

export function connectionLabel(status: ConnectionStatus): string {
  return STATUS_LABEL[status];
}
