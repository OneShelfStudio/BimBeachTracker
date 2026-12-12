import Link from "next/link";
import type { Metadata } from "next";
import { CloudRain, Compass, Droplets, Sun, Waves, Wind } from "lucide-react";
import { getIslandConditionsPayload } from "@/lib/openMeteo";
import { ACTIVE_ISLAND } from "@/lib/islandConfig";
import { rankBestRightNow } from "@/lib/scoring";
import type { CoastSector } from "@/lib/beaches";
import OceanBackground from "@/components/OceanBackground";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Barbados Beach Weather & 7-Day Marine Forecast | BIM Beach Tracker",
  description:
    "Live Barbados coastal weather, air & water temperatures, humidity, rain probability, wind speed, and 7-day forecast across West, South, East/Southeast, and North coasts.",
  openGraph: {
    title: "Barbados Beach Weather & 7-Day Marine Forecast | BIM Beach Tracker",
    description:
      "Live coastal weather, sky conditions, air & water temperatures, and 7-day wave outlook across all 4 Barbados coasts.",
    url: "https://www.bimbeachtracker.com/weather",
    siteName: "BIM Beach Tracker",
    type: "website",
    images: [
      {
        url: "/api/og?type=weather",
        width: 1200,
        height: 630,
        alt: "Barbados Beach Weather & 7-Day Marine Forecast | BIM Beach Tracker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Barbados Beach Weather & 7-Day Marine Forecast | BIM Beach Tracker",
    description:
      "Live coastal weather and 7-day forecast across West, South, East/Southeast, and North Barbados.",
    images: ["/api/og?type=weather"],
  },
};

const COAST_ORDER: CoastSector[] = ACTIVE_ISLAND.coastOrder;

const COAST_DESCRIPTIONS: Record<CoastSector, string> = {
  West: "Calm Platinum Coast bays (Paynes Bay, Mullins, Folkestone) sheltered from Atlantic trade winds.",
  South: "Lively reef-protected beaches and kite/surf zones (Carlisle Bay, Dover, Miami, Silver Sands).",
  "East/Southeast": "Dramatic Atlantic swell, trade breezes, and surf breaks (Bathsheba, Bottom Bay, Crane).",
  North: "Rugged coastal cliffs and northern cove conditions (Animal Flower Cave, Archers Bay).",
};

export default async function WeatherPage() {
  const payload = await getIslandConditionsPayload();
  const topCalm = rankBestRightNow(payload.beaches, 3);

  const weatherFaqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is the Barbados beach weather and water temperature today?",
        acceptedAnswer: {
          "@type": "Answer",
          text: `Updated ${payload.currentDateFullLabel || "today"} (${payload.astDisplayTime}): ${payload.beaches[0]?.marine.weatherLabel || "Tropical breeze"} with water temperature around ${(payload.beaches[0]?.marine.waterTempC ?? 28.4).toFixed(1)}C and ${payload.islandSummary.dominantWindLabel}.`,
        },
      },
      {
        "@type": "Question",
        name: "Which Barbados coast has the best beach weather and calmest water today?",
        acceptedAnswer: {
          "@type": "Answer",
          text: `Top calm beaches right now include ${topCalm.map((b) => `${b.beach.name} (${b.inshoreWaveM.toFixed(2)}m)`).join(", ")}.`,
        },
      },
    ],
  };

  const sampleByCoast = COAST_ORDER.map((coast) => {
    const matches = payload.beaches.filter((b) => b.beach.coast === coast);
    const rep = matches[0] || payload.beaches[0];
    const daily = payload.dailyForecastByCoast?.[coast] || [];
    return { coast, rep, daily, count: matches.length };
  });

  return (
    <div className="relative min-h-screen bg-[#030d18] text-slate-100 overflow-x-hidden">
      <OceanBackground />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(weatherFaqJsonLd) }}
      />
      <SiteNav />

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 space-y-10">
        {/* Header */}
        <header className="space-y-3 border-b border-white/15 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300">
              Live Coastal Weather &amp; 7-Day Outlook
            </span>
            <span className="text-xs text-slate-400">
              {payload.currentDateFullLabel ? `${payload.currentDateFullLabel} · ` : ""}
              Updated {payload.astDisplayTime} · Open-Meteo &amp; MET Norway
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white">
            Barbados Beach Weather &amp; 7-Day Forecast
          </h1>
          <p className="max-w-3xl text-sm sm:text-base text-slate-300 font-light leading-relaxed">
            Real-time sky conditions, feels-like temperatures, humidity, rain probability, trade winds, and 7-day wave outlooks broken down by Barbados coast sector.
          </p>
          {topCalm.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-amber-300">
                Calmest Beaches Right Now:
              </span>
              {topCalm.map((b) => (
                <Link
                  key={b.beach.slug}
                  href={`/beach/${b.beach.slug}`}
                  className="rounded-sm border border-white/15 bg-white/5 px-2.5 py-1 text-slate-200 hover:border-amber-300 hover:text-amber-200 transition"
                >
                  {b.beach.name.replace(/\s*\([^)]*\)/g, "")} ({b.inshoreWaveM.toFixed(2)}m)
                </Link>
              ))}
              <Link
                href="/cameras"
                className="ml-auto font-bold uppercase tracking-wider text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
              >
                Watch Live Cams →
              </Link>
            </div>
          )}
        </header>

        {/* Live Coast Weather Summary Cards */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Sun className="h-4 w-4 text-amber-300" />
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white">
              Right Now Across Barbados Coasts
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sampleByCoast.map(({ coast, rep, count }) => {
              const m = rep.marine;
              return (
                <div
                  key={coast}
                  className="rounded-sm border border-white/15 bg-[#061423]/95 p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-300 block">
                        {coast} Coast · {count} Beaches
                      </span>
                      <h3 className="mt-1 font-serif text-xl font-bold text-white">
                        {m.weatherLabel || "Tropical Breeze"}
                      </h3>
                    </div>
                    <span className="text-lg font-bold text-amber-300">
                      {m.airTempC !== undefined ? `${m.airTempC.toFixed(0)}°C` : "29°C"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 font-light leading-relaxed">
                    {COAST_DESCRIPTIONS[coast]}
                  </p>

                  <div className="grid grid-cols-2 gap-2.5 border-t border-white/10 pt-3 text-xs">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                        Feels Like / Water
                      </span>
                      <span className="font-bold text-white">
                        {m.feelsLikeC !== undefined ? `${m.feelsLikeC.toFixed(0)}°C` : "--"} /{" "}
                        {(m.waterTempC ?? 28.4).toFixed(1)}°C
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                        Humidity &amp; Rain
                      </span>
                      <span className="font-bold text-white">
                        {m.humidityPct !== undefined ? `${Math.round(m.humidityPct)}%` : "--"}{" "}
                        {m.precipitationMm !== undefined && m.precipitationMm > 0
                          ? `· ${m.precipitationMm.toFixed(1)}mm`
                          : "· Dry"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                        Trade Wind
                      </span>
                      <span className="font-bold text-white flex items-center gap-1">
                        <Wind className="h-3 w-3 text-cyan-300" />
                        {Math.round(m.windSpeedKmh)} km/h {rep.compassWindLabel}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                        Nearshore Wave
                      </span>
                      <span className="font-bold text-white flex items-center gap-1">
                        <Waves className="h-3 w-3 text-amber-300" />
                        {rep.inshoreWaveM.toFixed(2)}m
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7-Day Forecast Per Coast */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CloudRain className="h-4 w-4 text-cyan-300" />
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white">
                7-Day Coast-by-Coast Weather &amp; Surf Outlook
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              High / Low °C · Rain Probability · Max Wind &amp; Offshore Wave
            </span>
          </div>

          <div className="space-y-5">
            {sampleByCoast.map(({ coast, daily }) => (
              <div
                key={coast}
                className="rounded-sm border border-white/15 bg-[#040e1b]/95 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Compass className="h-4 w-4 text-amber-300" />
                    <h3 className="font-serif text-lg font-bold text-white">
                      {coast} Coast 7-Day Forecast
                    </h3>
                  </div>
                  <Link
                    href="/"
                    className="text-[11px] font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
                  >
                    Filter {coast} Beaches on Map ↗
                  </Link>
                </div>

                {daily.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                    {daily.map((day) => (
                      <div
                        key={day.dateIso}
                        className="rounded-sm border border-white/10 bg-white/[0.03] p-3 text-center space-y-1.5"
                      >
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                          {day.dayLabel}
                        </div>
                        {day.dateLabel && (
                          <div className="text-[11px] font-semibold text-cyan-200/90">
                            {day.dateLabel}
                          </div>
                        )}
                        <div
                          className="text-xs font-semibold text-white truncate"
                          title={day.weatherLabel}
                        >
                          {day.weatherLabel}
                        </div>
                        <div className="text-sm font-bold text-amber-300">
                          {Math.round(day.tempMaxC)}° / {Math.round(day.tempMinC)}°C
                        </div>
                        <div className="text-[11px] text-cyan-200 flex items-center justify-center gap-1">
                          <Droplets className="h-3 w-3 text-cyan-300" />
                          <span>{Math.round(day.rainChanceMaxPct)}% rain</span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Wind {Math.round(day.windMaxKmh)} km/h
                          {day.waveHeightMaxM !== undefined ? ` · ${day.waveHeightMaxM.toFixed(1)}m` : ""}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    7-day forecast temporarily refreshing for {coast} Coast.
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Tides & Sun Schedule */}
        <section className="rounded-sm border border-white/15 bg-[#061423]/95 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
              Today&apos;s Barbados Tides &amp; Sun ({payload.tideSchedule.dateLabel})
            </h2>
            <span className="text-xs text-slate-300">
              Sunrise <strong>{payload.tideSchedule.sunrise}</strong> · Sunset{" "}
              <strong>{payload.tideSchedule.sunset}</strong>
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {payload.tideSchedule.events.map((ev, idx) => (
              <div
                key={idx}
                className="rounded-sm border border-white/10 bg-[#040c16] p-3 text-center"
              >
                <span
                  className={`text-[10px] font-bold uppercase tracking-widest block ${
                    ev.state === "High" ? "text-cyan-300" : "text-amber-300"
                  }`}
                >
                  {ev.state} Tide
                </span>
                <span className="mt-1 block text-base font-bold text-white">
                  {ev.time}
                </span>
                <span className="mt-0.5 block text-[11px] text-slate-400">
                  {ev.heightM} ({ev.heightFt})
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
