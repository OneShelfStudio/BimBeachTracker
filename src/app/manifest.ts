import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BIM Beach Tracker · Barbados Live Beach & Sargassum Guide",
    short_name: "BIM Beaches",
    description:
      "Real-time Barbados beach cameras, live sargassum detection, high and low tides, and reef wave reports across 46 beaches.",
    start_url: "/",
    display: "standalone",
    background_color: "#030d18",
    theme_color: "#030d18",
    icons: [
      {
        src: "/images/bim-beach-tracker-logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
