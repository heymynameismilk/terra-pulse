import { createQueryClient } from "@/shared/api";
import { DatasetRegistryProvider } from "@/shared/registry";
import { TooltipProvider } from "@/shared/ui";
import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { datasets } from "./registry";

const queryClient = createQueryClient();

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <DatasetRegistryProvider datasets={datasets}>
        <TooltipProvider>{children}</TooltipProvider>
      </DatasetRegistryProvider>
    </QueryClientProvider>
  );
}
