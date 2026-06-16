import { RouterProvider } from "@tanstack/react-router";
import { preconnect, prefetchDNS } from "react-dom";
import { Providers } from "./providers";
import { router } from "./router";

export function App() {
  preconnect("https://basemaps.cartocdn.com", { crossOrigin: "anonymous" });
  prefetchDNS("https://earthquake.usgs.gov");
  prefetchDNS("https://geocoding-api.open-meteo.com");
  prefetchDNS("https://www.seismicportal.eu");

  return (
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  );
}
