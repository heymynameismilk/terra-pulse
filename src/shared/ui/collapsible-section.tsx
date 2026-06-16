import { cn } from "@/shared/lib";
import { ChevronDown } from "lucide-react";
import { type ReactNode, useState } from "react";

export function CollapsibleSection({
  title,
  defaultOpen = true,
  headerRight,
  fill = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  headerRight?: ReactNode;
  fill?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={cn(
        "flex flex-col border-b border-line",
        fill && open ? "min-h-0 flex-1" : "shrink-0",
      )}
    >
      <div className="flex items-center gap-2 px-4 py-3">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="flex flex-1 items-center gap-2 text-left text-sm font-semibold text-fg transition hover:text-subtle"
        >
          <ChevronDown
            className={cn("size-4 text-muted transition-transform", open ? "" : "-rotate-90")}
          />
          {title}
        </button>
        {headerRight}
      </div>
      {open && (
        <div className={cn(fill ? "flex min-h-0 flex-1 flex-col" : "px-4 pb-3")}>{children}</div>
      )}
    </div>
  );
}
