import Link from "next/link";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Droplets,
  ExternalLink,
  MessageCircle,
  Navigation,
  Sun,
  Wind,
} from "lucide-react";
import { BARBADOS_BEACHES, getBeachBySlug } from "@/lib/beaches";
import { getCamerasForBeach, getNearestCameraNeighbor } from "@/lib/cameras";
import { getIslandConditionsPayload } from "@/lib/openMeteo";
import {
  getGeoContextForPartner,
  getPartnerForBeach,
  ISLAND_PARTNERS,
} from "@/lib/sponsors";
import { analyzeWindSurfaceEffect, predictInshoreWave, rankBestRightNow } from "@/lib/scoring";
import AdUnit from "@/components/AdUnit";
import BeachAffiliateStrip from "@/components/BeachAffiliateStrip";
import OceanBackground from "@/components/OceanBackground";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import TrackedPartnerLink from "@/components/TrackedPartnerLink";
import ZoomableCamImage from "@/components/ZoomableCamImage";

export const revalidate = 300;

export function generateStaticParams() {
  return BARBADOS_BEACHES.map((beach) => ({ slug: beach.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const beach = getBeachBySlug(params.slug);
  if (!beach) return {};

  const url = `https://www.bimbeachtracker.com/beach/${beach.slug}`;
  const title = `${beach.name} (${beach.parish}, Barbados) | Live Beach Cameras, Sargassum & Tide Report`;
  const description = `Check live water conditions, sargassum seaweed levels, daily high & low tide times, and live beach cameras at ${beach.name} on the ${beach.coast} Coast of Barbados. ${beach.description}`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "BimBeachTracker",
      type: "website",
      images: [
        {
          url: `/api/og?type=beach&slug=${beach.slug}`,
          width: 1200,
          height: 630,
          alt: `${beach.name} Live Conditions | BIM Beach Tracker`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/api/og?type=beach&slug=${beach.slug}`],
    },
  };
}

export default async function BeachStationDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const { slug } = params;
  const beach = getBeachBySlug(slug);
  if (!beach) {
    notFound();
  }

  const payload = await getIslandConditionsPayload();
  const telemetry =
    payload.beaches.find((b) => b.beach.slug === slug) || payload.beaches[0];
  const coastHourly =
    payload.hourlyForecastByCoast?.[beach.coast] || payload.hourlyForecast;
  const coastDaily = payload.dailyForecastByCoast?.[beach.coast];
  const cameras = getCamerasForBeach(slug);
  const nearestCam = cameras.length === 0 ? getNearestCameraNeighbor(slug) : null;
  const camCacheBust = payload.generatedAtIso
    ? Math.floor(Date.parse(payload.generatedAtIso) / 30000)
    : Math.floor(Date.now() / 60000);
  const pivot = telemetry.pivotRecommendation;
  const partner = getPartnerForBeach(beach.slug, beach.name);
  const topCalmBeaches = rankBestRightNow(payload.beaches, 3).filter(
    (b) => b.beach.slug !== beach.slug
  );

  const friendlyWater =
    telemetry.inshoreWaveM <= 0.25
      ? "Calm like a swimming pool today"
      : telemetry.inshoreWaveM <= 0.5
      ? "Gentle nearshore swimming waves"
      : "Wavy / surf conditions today";

  const friendlySeaweed =
    telemetry.effectiveSargassumScore <= 15
      ? "Shoreline and water are clear of seaweed"
      : telemetry.effectiveSargassumScore <= 35
      ? "Light seaweed patches along the sand"
      : "Noticeable seaweed today";

  const windAnalysis = analyzeWindSurfaceEffect(
    beach,
    telemetry.marine.windDirectionDeg,
    telemetry.marine.windSpeedKmh
  );

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Beach", "TouristAttraction"],
        name: `${beach.name}, Barbados`,
        description: beach.description,
        url: `https://www.bimbeachtracker.com/beach/${beach.slug}`,
        isAccessibleForFree: true,
        geo: {
          "@type": "GeoCoordinates",
          latitude: beach.lat,
          longitude: beach.lon,
        },
        containedInPlace: {
          "@type": "AdministrativeArea",
          name: `${beach.parish}, Barbados`,
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `Is ${beach.name} in Barbados calm for swimming today?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `${friendlyWater} right now at ${beach.name} (${beach.parish}, ${beach.coast} Coast), with predicted inshore wave height around ${telemetry.inshoreWaveM.toFixed(2)}m. Wind surface status: ${windAnalysis.label}. ${windAnalysis.explanation}`,
            },
          },
          {
            "@type": "Question",
            name: `Does ${beach.name} have sargassum seaweed today?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `Current telemetry for ${beach.name}: ${friendlySeaweed}. Live island updates run continuously at BimBeachTracker.com.${cameras.length > 0 ? ` There are also ${cameras.length} live camera feed(s) available to inspect ${beach.name} directly.` : ""}`,
            },
          },
          {
            "@type": "Question",
            name: `What are today's high and low tide times at ${beach.name}?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `Next tide event: ${payload.tideSchedule.nextTideSummary}. Today's Barbados tide schedule (${payload.tideSchedule.dateLabel}): ${payload.tideSchedule.events.map((ev) => `${ev.state} Tide at ${ev.time} (${ev.heightM})`).join(", ")}.`,
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="relative min-h-screen bg-[#030d18] text-slate-100 overflow-x-hidden">
      <OceanBackground />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <SiteNav />
      <div className="relative z-10 px-4 py-6 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-5xl space-y-8">
        {/* Back Link */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300 hover:text-amber-200"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Barbados Beach Guide</span>
          </Link>

          <span className="text-xs text-slate-400">
            {beach.parish} · {beach.coast} Coast · Updated {payload.astDisplayTime}
          </span>
        </div>

        {/* Hero Beach Guide Card */}
        <div className="rounded-sm border border-white/15 bg-[#06101b] p-6 sm:p-10 shadow-2xl space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                {beach.parish} · {beach.coast} Coast
              </p>
              <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white">
                {beach.name}
              </h1>
              {beach.vibeTag && (
                <p className="text-sm font-medium text-amber-200">
                  {beach.vibeTag}
                </p>
              )}
              <p className="pt-2 max-w-2xl text-sm sm:text-base text-slate-200 font-light leading-relaxed">
                {beach.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${beach.lat},${beach.lon}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm bg-amber-300 px-4 py-3 text-xs font-bold uppercase tracking-widest text-slate-950 shadow-lg transition hover:bg-amber-200"
              >
                <Navigation className="h-4 w-4" />
                <span>Directions</span>
              </a>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Barbados Beach Update for ${beach.name}:\n\n` +
                  `* Status: ${friendlyWater} (${friendlySeaweed})\n` +
                  `* Coast: ${beach.coast} (${beach.parish})\n` +
                  `* Next Tide: ${payload.tideSchedule.nextTideSummary}\n\n` +
                  `Check live conditions and cameras:\nhttps://www.bimbeachtracker.com/beach/${beach.slug}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-xs font-bold uppercase tracking-widest text-emerald-300 shadow-lg transition hover:bg-emerald-900/50 hover:border-emerald-400"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Conversational Water & Beach Check */}
          <div className="border-t border-b border-white/15 py-5 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-widest text-amber-300">
                Swimming &amp; Waves
              </span>
              <p className="mt-1 font-serif text-xl font-bold text-white">
                {friendlyWater}
              </p>
            </div>

            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-widest text-amber-300">
                Seaweed &amp; Sand
              </span>
              <p className="mt-1 font-serif text-xl font-bold text-emerald-300">
                {friendlySeaweed}
              </p>
            </div>

            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-widest text-amber-300">
                Next Tide Today
              </span>
              <p className="mt-1 font-serif text-lg font-bold text-white">
                {payload.tideSchedule.nextTideSummary}
              </p>
            </div>
          </div>

          {/* Live Beach Weather Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-sm border border-white/10 bg-[#040e1b] p-4 text-xs">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                Live Sky
              </span>
              <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-bold text-amber-200">
                <Sun className="h-3.5 w-3.5 text-amber-300" />
                {telemetry.marine.weatherLabel || "Tropical Breeze"}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                Air &amp; Feels Like
              </span>
              <span className="mt-0.5 block text-sm font-bold text-white">
                {telemetry.marine.airTempC !== undefined
                  ? `${telemetry.marine.airTempC.toFixed(1)}°C (${Math.round(
                      (telemetry.marine.airTempC * 9) / 5 + 32
                    )}°F)`
                  : "Warm"}
                {telemetry.marine.feelsLikeC !== undefined
                  ? ` · Feels ${telemetry.marine.feelsLikeC.toFixed(0)}°C`
                  : ""}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                Humidity &amp; Rain
              </span>
              <span className="mt-0.5 block text-sm font-bold text-white">
                {telemetry.marine.humidityPct !== undefined
                  ? `${Math.round(telemetry.marine.humidityPct)}% RH`
                  : "Tropical"}
                {telemetry.marine.precipitationMm !== undefined &&
                telemetry.marine.precipitationMm > 0
                  ? ` · ${telemetry.marine.precipitationMm.toFixed(1)}mm`
                  : " · Dry"}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                Water Temp &amp; UV
              </span>
              <span className="mt-0.5 block text-sm font-bold text-white">
                {(telemetry.marine.waterTempC ?? 28.4).toFixed(1)}°C
                {telemetry.marine.uvIndex !== undefined
                  ? ` · UV ${telemetry.marine.uvIndex.toFixed(1)}`
                  : ""}
              </span>
            </div>
          </div>

          {/* Wind Surface & Wave Groom Engine (Offshore vs Onshore) */}
          <div className="rounded-sm border border-white/10 bg-[#040e1b] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Wind className="h-4 w-4 text-cyan-300" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                  Wind &amp; Water Surface
                </span>
              </div>
              <span
                className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-sm border ${
                  windAnalysis.tone === "good"
                    ? "border-emerald-500/30 bg-emerald-950/40 text-emerald-300"
                    : windAnalysis.tone === "ok"
                    ? "border-amber-500/30 bg-amber-950/40 text-amber-300"
                    : "border-rose-500/30 bg-rose-950/40 text-rose-300"
                }`}
              >
                {windAnalysis.label}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-light">
              {windAnalysis.explanation}
            </p>
          </div>

          {/* 24-HOUR SWELL & TIDE FORECAST TIMELINE */}
          {coastHourly && coastHourly.length > 0 && (
            <div className="rounded-sm border border-white/10 bg-[#040e1b] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-300" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    24-Hour Wave &amp; Weather Forecast
                  </h3>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Hourly Planning
                </span>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-2 pt-1 scrollbar-thin scrollbar-thumb-white/20">
                {coastHourly.slice(0, 16).map((pt, idx) => {
                  const predM = predictInshoreWave(beach, pt);
                  const tone =
                    predM <= 0.3
                      ? "text-emerald-300 border-emerald-500/30 bg-emerald-950/20"
                      : predM <= 0.65
                      ? "text-amber-300 border-amber-500/30 bg-amber-950/20"
                      : "text-rose-300 border-rose-500/30 bg-rose-950/20";
                  return (
                    <div
                      key={idx}
                      className={`shrink-0 w-20 text-center rounded-sm border p-2 space-y-1 ${tone}`}
                    >
                      <div className="text-[11px] font-bold text-slate-300">
                        {pt.hourLabel}
                      </div>
                      <div className="text-xs font-bold">{predM.toFixed(2)}m</div>
                      <div className="text-[10px] text-slate-200 font-medium">
                        {pt.temperatureC !== undefined
                          ? `${Math.round(pt.temperatureC)}°C`
                          : `${Math.round(pt.windSpeedKmh)} km/h`}
                        {pt.rainChancePct !== undefined && pt.rainChancePct > 0
                          ? ` · ${Math.round(pt.rainChancePct)}%`
                          : ""}
                      </div>
                      <div className="text-[9px] uppercase tracking-wider text-slate-400 font-medium">
                        {Math.round(pt.windSpeedKmh)} km/h
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400 font-light">
                Predicted inshore wave height adjusted for reef protection and trade wind angle.
              </p>
            </div>
          )}

          {/* 7-DAY FUTURE WEATHER & WAVE OUTLOOK */}
          {coastDaily && coastDaily.length > 0 && (
            <div className="rounded-sm border border-white/10 bg-[#040e1b] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sun className="h-4 w-4 text-amber-300" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    7-Day {beach.coast} Coast Weather &amp; Wave Outlook
                  </h3>
                </div>
                <Link
                  href="/weather"
                  className="text-[10px] font-semibold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
                >
                  All Barbados Coasts ↗
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {coastDaily.map((day) => (
                  <div
                    key={day.dateIso}
                    className="rounded-sm border border-white/10 bg-white/[0.03] p-2.5 text-center space-y-1"
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                      {day.dayLabel}
                    </div>
                    {day.dateLabel && (
                      <div className="text-[10px] font-medium text-cyan-200/90">
                        {day.dateLabel}
                      </div>
                    )}
                    <div className="text-[11px] font-semibold text-white truncate" title={day.weatherLabel}>
                      {day.weatherLabel}
                    </div>
                    <div className="text-xs font-bold text-amber-300">
                      {Math.round(day.tempMaxC)}° / {Math.round(day.tempMinC)}°C
                    </div>
                    <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                      <Droplets className="h-3 w-3 text-cyan-300" />
                      <span>{Math.round(day.rainChanceMaxPct)}%</span>
                      {day.waveHeightMaxM !== undefined && (
                        <span>· {day.waveHeightMaxM.toFixed(1)}m</span>
                      )}
                    </div>
                    <div className="text-[9px] text-slate-400">
                      Wind {Math.round(day.windMaxKmh)} km/h
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Today's Exact High & Low Tides Strip */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span className="font-bold uppercase tracking-wider text-cyan-300">
                Today&apos;s High &amp; Low Tides ({payload.tideSchedule.dateLabel})
              </span>
              <span>
                Sunrise: {payload.tideSchedule.sunrise} · Sunset: {payload.tideSchedule.sunset}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-l border-white/15 bg-[#040c16]">
              {payload.tideSchedule.events.map((ev, idx) => (
                <div key={idx} className="border-r border-b border-white/15 p-3 text-center">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-widest block ${
                      ev.state === "High" ? "text-cyan-300" : "text-amber-300"
                    }`}
                  >
                    {ev.state} Tide
                  </span>
                  <span className="mt-1 block text-base font-bold text-white">{ev.time}</span>
                  <span className="mt-0.5 block text-[11px] text-slate-400">
                    {ev.heightM} ({ev.heightFt})
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Known For & Amenities as Plain Editorial Text */}
          {(beach.bestFor?.length || beach.amenities?.length) && (
            <div className="space-y-1.5 text-xs sm:text-sm text-slate-300">
              {beach.bestFor && beach.bestFor.length > 0 && (
                <p>
                  <strong className="text-amber-300 uppercase tracking-wider text-xs">
                    Known For:{" "}
                  </strong>
                  {beach.bestFor.join(" · ")}
                </p>
              )}
              {beach.amenities && beach.amenities.length > 0 && (
                <p>
                  <strong className="text-slate-400 uppercase tracking-wider text-xs">
                    On the Beach:{" "}
                  </strong>
                  {beach.amenities.join(" · ")}
                </p>
              )}
            </div>
          )}

          {/* Nearby Alternative Beach Recommendation */}
          {pivot && (
            <div className="border-l-2 border-amber-300 bg-white/[0.03] pl-4 py-3 pr-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300">
                  Nearby Calm Option · {pivot.estimatedDriveMinutes} Min Drive
                </span>
                <p className="mt-0.5 text-sm font-bold text-white">
                  {pivot.target.beach.name} ({pivot.target.beach.coast} Coast)
                </p>
              </div>
              <Link
                href={`/beach/${pivot.target.beach.slug}`}
                className="text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
              >
                View {pivot.target.beach.name} →
              </Link>
            </div>
          )}
        </div>

        {/* Sponsored Local Beach Business (shown high up right after Hero Card) */}
        {partner.isSponsored && (
          <div className="rounded-sm border border-amber-300/50 bg-[#071628] p-5 sm:p-7 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              {partner.logoUrl && (
                <div
                  className={`h-24 w-full sm:w-32 shrink-0 rounded-sm p-3 flex items-center justify-center ${
                    partner.logoTone === "dark"
                      ? "bg-[#040f1d] ring-1 ring-inset ring-white/10"
                      : "bg-white ring-1 ring-inset ring-slate-900/10"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={partner.logoUrl}
                    alt={partner.partnerName}
                    className="max-h-20 max-w-full object-contain"
                  />
                </div>
              )}
              <div className="flex-1 space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300 block">
                  On the Sand at {beach.name} · {partner.category}
                </span>
                <h2 className="font-serif text-2xl font-bold text-white">
                  {partner.partnerName}
                </h2>
                <p className="text-sm text-slate-300 font-light leading-relaxed">
                  {partner.perkOffer}
                </p>
                <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                  {partner.priceHint && (
                    <span className="text-xs font-medium text-amber-200">
                      {partner.priceHint}
                    </span>
                  )}
                  <TrackedPartnerLink
                    partnerId={partner.beachSlug}
                    source={`beach_spotlight_${beach.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-sm bg-amber-300 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-slate-950 transition hover:bg-amber-200"
                  >
                    <span>{partner.ctaLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </TrackedPartnerLink>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Island Alternatives to Reduce Bounce Rate */}
        {topCalmBeaches.length > 0 && (
          <div className="rounded-sm border border-white/10 bg-[#040e1b]/95 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold uppercase tracking-wider text-amber-300">
                Calmest Nearby Today:
              </span>
              {topCalmBeaches.map((alt) => (
                <Link
                  key={alt.beach.slug}
                  href={`/beach/${alt.beach.slug}`}
                  className="rounded-sm border border-white/15 bg-white/5 px-2.5 py-1 text-slate-200 hover:border-amber-300 hover:text-amber-200 transition"
                >
                  {alt.beach.name.replace(/\s*\([^)]*\)/g, "")} ({alt.inshoreWaveM.toFixed(2)}m)
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/cameras"
                className="font-bold uppercase tracking-wider text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
              >
                Live Webcams
              </Link>
              <Link
                href="/guides"
                className="font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
              >
                Beach Guides
              </Link>
            </div>
          </div>
        )}

        <AdUnit
          slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_BEACH_SLUG || process.env.NEXT_PUBLIC_ADSENSE_SLOT_BEACH_TOP || "4800798822"}
          variant="beach"
          label="Sponsored"
        />

        {/* Live Beach Cameras (or Nearest Neighboring Camera) */}
        {cameras.length > 0 ? (
          <div className="rounded-sm border border-white/15 bg-[#06101b] p-6 sm:p-8 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                Real-Time View
              </p>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-white">
                Live Beach Cameras at {beach.name} ({cameras.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {cameras.map((cam) => (
                <div
                  key={cam.id}
                  className="overflow-hidden rounded-sm border border-white/15 bg-black"
                >
                  <ZoomableCamImage
                    src={`${cam.snapshotUrl}?t=${camCacheBust}`}
                    alt={cam.name}
                    title={`${beach.name} · ${cam.viewAngleLabel || cam.name}`}
                    subtitle={`Live feed via ${cam.provider}`}
                  />
                  <div className="flex items-center justify-between p-4 text-xs">
                    <div>
                      <span className="font-bold text-white block">
                        {cam.viewAngleLabel || cam.name}
                      </span>
                      <span className="text-slate-400">
                        Live feed via {cam.provider}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                      ● Live Feed
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
              <strong className="text-amber-300">Webcam Ownership Notice:</strong> BimBeachTracker does not own or operate these coastal webcam feeds. For issues with individual government beach cameras, please contact the Barbados National Conservation Commission (NCC) at (246) 536-0617, ncc@ncc.gov.bb, or www.nccbarbados.com.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-sm border border-white/15 bg-[#06101b] p-6 sm:p-8 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                  Geo-Verified Beach View
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-white">
                  {beach.name} Shoreline Photo
                </h2>
              </div>
              <div className="overflow-hidden rounded-sm border border-white/15 bg-black max-w-2xl">
                <ZoomableCamImage
                  src={beach.coverPhoto}
                  alt={beach.name}
                  title={`${beach.name} · ${beach.coast} Coast`}
                  subtitle={beach.photoAttribution || `${beach.parish}, Barbados`}
                />
                {beach.photoAttribution && (
                  <p className="px-4 py-2.5 text-[11px] text-slate-400 border-t border-white/10">
                    {beach.photoAttribution}
                  </p>
                )}
              </div>
            </div>

            {nearestCam && (
              <div className="rounded-sm border border-white/15 bg-[#06101b] p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                  Nearest Coast Camera · {nearestCam.driveMins} Min Drive ({nearestCam.distanceKm} km)
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-white">
                  Nearby Live View at {nearestCam.neighborBeach.name}
                </h2>
              </div>
              <Link
                href={`/beach/${nearestCam.neighborBeach.slug}`}
                className="text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
              >
                View All Cameras at {nearestCam.neighborBeach.name} →
              </Link>
            </div>
            <div className="overflow-hidden rounded-sm border border-white/15 bg-black max-w-2xl">
              <div className="aspect-video w-full bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${nearestCam.primaryCamera.snapshotUrl}?t=${camCacheBust}`}
                  alt={nearestCam.primaryCamera.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between p-4 text-xs">
                <div>
                  <span className="font-bold text-white block">
                    {nearestCam.primaryCamera.name}
                  </span>
                  <span className="text-slate-400">
                    Closest live camera along the {nearestCam.neighborBeach.coast} Coast
                  </span>
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                  ● Live Feed
                </span>
              </div>
            </div>
              </div>
            )}
          </div>
        )}

        {/* Empty Sponsor Slot (only shown below cameras when no local sponsor is assigned) */}
        {!partner.isSponsored && (
          <div className="rounded-sm border border-dashed border-amber-300/40 bg-[#06101b] p-6 sm:p-8 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
              Empty Sponsor Slot · Rent This Space
            </span>
            <h3 className="font-serif text-2xl font-bold text-white">
              {partner.partnerName}
            </h3>
            <p className="text-sm text-slate-300 font-light leading-relaxed">
              {partner.perkOffer}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              {partner.priceHint && (
                <span className="text-xs font-medium text-amber-200">
                  {partner.priceHint}
                </span>
              )}
              <Link
                href="/sponsor"
                className="inline-flex items-center gap-1.5 rounded-sm bg-amber-300 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-slate-950 transition hover:bg-amber-200"
              >
                <span>Rent This Space &amp; View Rates →</span>
              </Link>
            </div>
          </div>
        )}

        {/* Island-Wide Partners */}
        <div className="rounded-sm border border-white/15 bg-[#06101b] p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
                Explore &amp; Get Around Barbados
              </p>
              <h3 className="font-serif text-xl font-bold text-white">
                Featured Barbados Partners
              </h3>
            </div>
            <Link
              href="/sponsor"
              className="text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              Advertise here →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ISLAND_PARTNERS.map((ip) => {
              const geoCtx = getGeoContextForPartner(ip, {
                beachName: beach.name,
                coast: beach.coast,
              });
              return (
              <div
                key={ip.id}
                className="rounded-sm border border-white/10 bg-[#040c16] p-4 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                      {ip.badge}
                    </span>
                    {geoCtx && (
                      <span className="rounded-sm border border-emerald-400/35 bg-emerald-950/40 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        {geoCtx.label}
                      </span>
                    )}
                  </div>
                  <div
                    className={`h-24 w-full rounded-sm px-5 py-3 flex items-center justify-center ${
                      ip.logoTone === "light"
                        ? "bg-white ring-1 ring-inset ring-slate-900/10"
                        : "bg-gradient-to-br from-[#081729] via-[#040f1d] to-[#020810] ring-1 ring-inset ring-white/10"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ip.logoUrl}
                      alt={ip.name}
                      className="max-h-16 max-w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                  <h4 className="font-serif text-lg font-bold text-white">
                    {ip.name}
                  </h4>
                  <p className="text-xs text-slate-300 font-light leading-relaxed">
                    {ip.description}
                  </p>
                </div>
                <TrackedPartnerLink
                  partnerId={ip.id}
                  source={`beach_${beach.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
                >
                  <span>{ip.ctaLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </TrackedPartnerLink>
              </div>
              );
            })}
          </div>
        </div>

        {/* Non-Intrusive Contextual Travel Affiliates (Gracefully hidden when unconfigured) */}
        <BeachAffiliateStrip beach={beach} />

        {/* Community Environmental Partner */}
        <div className="rounded-sm border border-emerald-400/30 bg-emerald-950/25 p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300 block">
              Community Environmental Partner
            </span>
            <p className="text-xs sm:text-sm text-slate-200 font-light">
              BimBeachTracker &amp; Digital Dads LLC are proud official sponsors of{" "}
              <strong className="text-white font-semibold">www.keepbarbadosclean.com</strong>, supporting island-wide beach and community cleanups across Barbados.
            </p>
          </div>
          <TrackedPartnerLink
            partnerId="keep-barbados-clean"
            source={`beach_${beach.slug}_banner`}
            className="inline-flex items-center gap-1.5 rounded-sm border border-emerald-400/50 bg-emerald-400/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-300 hover:bg-emerald-400/20 transition"
          >
            <span>Visit KeepBarbadosClean.com</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </TrackedPartnerLink>
        </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
