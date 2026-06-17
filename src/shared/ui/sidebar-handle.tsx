import { cn } from "@/shared/lib";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface SidebarHandleProps {
  side: "left" | "right";
  open: boolean;
  onToggle: () => void;
}

export function SidebarHandle({ side, open, onToggle }: SidebarHandleProps) {
  const pointsLeft = (side === "left") === open;
  const Icon = pointsLeft ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={side === "left" ? "Левая панель" : "Правая панель"}
      className={cn(
        "sidebar-handle max-md:hidden",
        side === "left" ? "sidebar-handle--left" : "sidebar-handle--right",
      )}
    >
      <Icon className="size-4" />
    </button>
  );
}
