import { Metadata } from "next";
import OceanBackground from "@/components/OceanBackground";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import CamerasDirectoryClient from "@/components/CamerasDirectoryClient";
import { getIslandConditionsPayload } from "@/lib/openMeteo";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Live Barbados Beach Webcams | BimBeachTracker",
  description:
    "Watch 40+ live Barbados beach webcams across the West, South, East, and North coasts with real-time wave height and swim condition scores.",
  alternates: {
    canonical: "https://www.bimbeachtracker.com/cameras",
  },
};

export default async function CamerasPage() {
  const data = await getIslandConditionsPayload();

  return (
    <div className="relative min-h-screen bg-[#030d18] text-slate-100 overflow-x-hidden">
      <OceanBackground />
      <SiteNav />

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        <section className="space-y-3 border-b border-white/15 pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
            Updated {data.astDisplayTime} · {data.islandSummary.totalLiveCameras} Active Feeds
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-tight">
            Live Barbados Beach Webcams
          </h1>
          <p className="text-sm sm:text-base text-slate-300 font-light max-w-3xl leading-relaxed">
            Inspect real-time water clarity, surf, and shoreline seaweed before driving out. Filter by coast or tap any bay to open full multi-angle camera views.
          </p>
        </section>

        <CamerasDirectoryClient data={data} />
      </main>
      <SiteFooter />
    </div>
  );
}
