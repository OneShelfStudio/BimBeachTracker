import { Metadata } from "next";
import Link from "next/link";
import OceanBackground from "@/components/OceanBackground";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Simple Terms & Data Sources | BimBeachTracker",
  description:
    "Plain-English terms of use and exact public data sources powering BimBeachTracker.com across all 46 Barbados beaches.",
  alternates: {
    canonical: "https://www.bimbeachtracker.com/terms",
  },
};

export default function TermsPage() {
  return (
    <div className="relative min-h-screen bg-[#030d18] text-slate-100 overflow-x-hidden">
      <OceanBackground />
      <SiteNav />

      <main className="relative z-10 mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        <section className="space-y-3 border-b border-white/15 pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
            Plain-English Transparency
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-tight">
            Simple Terms &amp; Where Our Data Comes From
          </h1>
          <p className="text-sm sm:text-base text-slate-300 font-light leading-relaxed">
            No confusing legal jargon. Here is a clear breakdown of where BimBeachTracker pulls its live beach data and what to keep in mind before heading into the water.
          </p>
        </section>

        {/* Data Sources */}
        <section className="rounded-sm border border-white/15 bg-[#061220]/95 p-6 sm:p-8 space-y-5">
          <h2 className="font-serif text-2xl font-bold text-white">
            1. Where Our Live Data Is Pulled From
          </h2>
          <div className="space-y-4 text-sm text-slate-300 font-light leading-relaxed">
            <div className="border-l-2 border-cyan-400 pl-4 space-y-1">
              <h3 className="font-bold text-white">
                Ocean Waves, Swell, Wind &amp; Weather (Open-Meteo &amp; MET Norway)
              </h3>
              <p>
                Live offshore wave heights, swell direction, swell period, wind speed, gusts, air temperature, feels-like temperature, humidity, precipitation, sky conditions, 7-day coastal forecasts, water temperature, UV index, and ocean currents are pulled from{" "}
                <strong className="text-white">Open-Meteo Marine &amp; Weather APIs</strong> (open-meteo.com), with atmospheric fallback telemetry from{" "}
                <strong className="text-white">MET Norway</strong> (api.met.no). Our coastal model then translates offshore swell and wind angles into estimated nearshore conditions for each of the 46 beaches based on bay orientation and reef shelter.
              </p>
            </div>

            <div className="border-l-2 border-amber-300 pl-4 space-y-1">
              <h3 className="font-bold text-white">
                Daily Tide Times &amp; Sun Schedule (TideTime.org)
              </h3>
              <p>
                High tide and low tide times, tide heights (meters and feet), sunrise, and sunset times for Barbados are pulled from{" "}
                <strong className="text-white">TideTime.org</strong>.
              </p>
            </div>

            <div className="border-l-2 border-emerald-400 pl-4 space-y-1">
              <h3 className="font-bold text-white">
                Live Beach Webcams (Barbados NCC / IWCP &amp; Local Partners)
              </h3>
              <p>
                Live camera snapshots are linked from publicly accessible coastal feeds operated by the{" "}
                <strong className="text-white">Barbados National Conservation Commission (NCC) / IWCP</strong> and beachfront partners (such as Radisson Aquatica, Savvy on the Bay, Soup Bowl, and The Fish Pot). BimBeachTracker does not own or operate these webcam feeds, and stale/offline feeds are automatically hidden. For issues or inquiries regarding individual government beach cameras, please contact the National Conservation Commission (NCC) at (246) 536-0617, ncc@ncc.gov.bb, or www.nccbarbados.com.
              </p>
            </div>

            <div className="border-l-2 border-white/30 pl-4 space-y-1">
              <h3 className="font-bold text-white">
                Community Beach Check-Ins
              </h3>
              <p>
                Visitors can optionally submit quick water-clarity or seaweed check-ins from a beach. These are crowd-sourced snapshots meant to help fellow beachgoers.
              </p>
            </div>
          </div>
        </section>

        {/* Simple Terms */}
        <section className="rounded-sm border border-white/15 bg-[#061220]/95 p-6 sm:p-8 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-white">
            2. Simple Terms of Use
          </h2>
          <ul className="space-y-3 text-sm text-slate-300 font-light leading-relaxed list-disc list-inside">
            <li>
              <strong className="text-white">Informational Guide Only:</strong> Ocean weather and currents can change fast. BimBeachTracker is a free planning guide and should never replace your own judgment on the sand.
            </li>
            <li>
              <strong className="text-white">Follow Lifeguards &amp; Flags:</strong> Always obey posted lifeguard flags, warnings, and local advisories at every beach in Barbados.
            </li>
            <li>
              <strong className="text-white">Free Public Access:</strong> You are welcome to use BimBeachTracker.com as much as you like for personal beach planning with zero accounts or fees.
            </li>
            <li>
              <strong className="text-white">Featured Businesses &amp; Sponsors:</strong> Businesses featured on the site link directly to their own websites or booking channels. Any rentals, tours, or purchases are directly between you and that business.
            </li>
          </ul>
          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs">
            <Link
              href="/privacy"
              className="font-bold uppercase tracking-wider text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
            >
              Read Privacy &amp; Data Handling →
            </Link>
            <Link
              href="/"
              className="font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              Back to Live Beach Map →
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
