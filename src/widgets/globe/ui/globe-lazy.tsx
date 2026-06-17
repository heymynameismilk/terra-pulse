import { type ComponentProps, Suspense, lazy } from "react";
import type { Globe as GlobeComponent } from "./globe";

const GlobeImpl = lazy(() => import("./globe").then((module) => ({ default: module.Globe })));

export function Globe(props: ComponentProps<typeof GlobeComponent>) {
  return (
    <Suspense fallback={<div className="h-full w-full bg-base" />}>
      <GlobeImpl {...props} />
    </Suspense>
  );
}
