import { Metadata } from "next";
import OceanBackground from "@/components/OceanBackground";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import BeachesDirectoryClient from "@/components/BeachesDirectoryClient";
import { getIslandConditionsPayload } from "@/lib/openMeteo";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "All 46 Barbados Beaches Live Directory | BimBeachTracker",
  description:
    "Browse all 46 Barbados beaches ranked by live swim score, nearshore wave height, sargassum risk, and coastal wind conditions.",
  alternates: {
    canonical: "https://www.bimbeachtracker.com/beaches",
  },
};

export default async function BeachesPage() {
  const data = await getIslandConditionsPayload();

  return (
    <div className="relative min-h-screen bg-[#030d18] text-slate-100 overflow-x-hidden">
      <OceanBackground />
      <SiteNav />

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        <section className="space-y-3 border-b border-white/15 pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
            Updated {data.astDisplayTime} · {data.beaches.length} Beaches
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-tight">
            All 46 Barbados Beaches Directory
          </h1>
          <p className="text-sm sm:text-base text-slate-300 font-light max-w-3xl leading-relaxed">
            Compare live inshore wave heights, swim comfort scores, and sargassum conditions across every bay in Barbados. Tap any beach for its full forecast and webcam view.
          </p>
        </section>

        <BeachesDirectoryClient data={data} />
      </main>
      <SiteFooter />
    </div>
  );
}
