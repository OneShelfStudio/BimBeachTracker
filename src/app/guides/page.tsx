import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import OceanBackground from "@/components/OceanBackground";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import { BARBADOS_GUIDES } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Barbados Beach Guides | Calm Swimming, Sargassum, Turtles & Surf",
  description:
    "Live Barbados beach guides powered by real-time swell, tide, wind, and seaweed data: calmest swimming bays, sargassum report, snorkeling with turtles, and surf conditions.",
  alternates: {
    canonical: "https://www.bimbeachtracker.com/guides",
  },
};

export default function GuidesIndexPage() {
  return (
    <div className="relative min-h-screen bg-[#030d18] text-slate-100 overflow-x-hidden">
      <OceanBackground />
      <SiteNav />

      <main className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        <header className="space-y-3 border-b border-white/15 pb-6">
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300">
            Live Barbados Guides
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white">
            Barbados Beach &amp; Water Guides
          </h1>
          <p className="max-w-3xl text-sm sm:text-base text-slate-300 font-light leading-relaxed">
            Pick what you are looking for today. Each guide pulls live wave height, trade winds, tide times, and seaweed risk across all 46 Barbados beaches.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {BARBADOS_GUIDES.map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className="group flex flex-col justify-between rounded-sm border border-white/15 bg-[#061220]/95 p-6 space-y-4 transition hover:border-amber-300/60"
            >
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-300 block">
                  {g.kicker}
                </span>
                <h2 className="font-serif text-2xl font-bold text-white group-hover:text-amber-300 transition">
                  {g.title}
                </h2>
                <p className="text-sm text-slate-300 font-light leading-relaxed">
                  {g.intro}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                <span>View Live Report</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
