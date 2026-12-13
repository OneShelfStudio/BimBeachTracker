"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  Clock,
  Compass,
  Droplets,
  ExternalLink,
  MessageCircle,
  MessageSquarePlus,
  Navigation,
  Share2,
  Sun,
  Video,
  Wind,
} from "lucide-react";
import { getBeachBySlug } from "@/lib/beaches";
import { estimateUserDistanceAndDrive } from "@/lib/pivot";
import {
  BarbadosTideSchedule,
  BeachTelemetryBundle,
  DailyCoastForecastPoint,
  HourlyForecastPoint,
} from "@/lib/openMeteo";
import { getCamerasForBeach, getNearestCameraNeighbor } from "@/lib/cameras";
import { buildPartnerOutUrl, getPartnerForBeach } from "@/lib/sponsors";
import {
  analyzeWindSurfaceEffect,
  plainStatusLabel,
  predictInshoreWave,
  statusToneClass,
} from "@/lib/scoring";
import type { VerifiedCheckInRecord } from "@/lib/supabase";
import PivotCard from "./PivotCard";
import BeachAffiliateStrip from "./BeachAffiliateStrip";
import ImageLightboxModal from "./ImageLightboxModal";
import { trackPartnerClickClient } from "./TrackedPartnerLink";
import type { CameraFreshnessInfo } from "@/app/api/camera-health/route";

interface ConditionsPanelProps {
  bundle: BeachTelemetryBundle;
  tideSchedule: BarbadosTideSchedule;
  hourlyForecast?: HourlyForecastPoint[];
  dailyForecast?: DailyCoastForecastPoint[];
  userCoords?: { lat: number; lon: number } | null;
  onSelectBeachSlug: (slug: string) => void;
  onOpenLiveCam: (slug: string) => void;
  onOpenSponsorModal: (slug: string) => void;
  onReportSubmitted?: () => void;
}

export default function ConditionsPanel({
  bundle,
  tideSchedule,
  hourlyForecast,
  dailyForecast,
  userCoords,
  onSelectBeachSlug,
  onOpenLiveCam,
  onOpenSponsorModal,
  onReportSubmitted,
}: ConditionsPanelProps) {
  const { beach, marine } = bundle;
  const fullBeach = getBeachBySlug(beach.slug) || beach;
  const userDist = userCoords
    ? estimateUserDistanceAndDrive(userCoords.lat, userCoords.lon, beach.lat, beach.lon)
    : null;
  const allCameras = getCamerasForBeach(beach.slug);
  const [freshnessMap, setFreshnessMap] = useState<Record<string, CameraFreshnessInfo>>({});
  const [openSection, setOpenSection] = useState<
    "tides" | "details" | "food" | "report" | null
  >("tides");
  const [copiedShare, setCopiedShare] = useState(false);
  const [heroZoomOpen, setHeroZoomOpen] = useState(false);

  // Simple 2-tap community report state
  const [recentReports, setRecentReports] = useState<VerifiedCheckInRecord[]>([]);
  const [reportWater, setReportWater] = useState<
    "Glassy" | "Light Ripple" | "Moderate Chop" | "Rough / Heavy"
  >("Glassy");
  const [reportSeaweed, setReportSeaweed] = useState<
    "None (0%)" | "Light Trace" | "Moderate Wrack" | "Heavy Blanket"
  >("None (0%)");
  const [reportName, setReportName] = useState("");
  const [reportNote, setReportNote] = useState("");
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  useEffect(() => {
    setReportSuccess(false);
    let cancelled = false;

    if (allCameras.length > 0) {
      fetch(`/api/camera-health?beachSlug=${encodeURIComponent(beach.slug)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!cancelled && data?.cameras) {
            setFreshnessMap(data.cameras);
          }
        })
        .catch(() => {});
    }

    fetch(`/api/checkins?beachSlug=${encodeURIComponent(beach.slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.checkIns)) {
          setRecentReports(data.checkIns.slice(0, 3));
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [beach.slug, allCameras.length]);

  const liveCameras = allCameras.filter((cam) => {
    const h = freshnessMap[cam.id];
    return h ? h.isLive : true;
  });
  const primaryCam = liveCameras[0] || allCameras[0];
  const primaryHealth = primaryCam ? freshnessMap[primaryCam.id] : undefined;
  const nearestCam = !beach.hasLiveCam ? getNearestCameraNeighbor(beach.slug) : null;

  const partner = getPartnerForBeach(beach.slug, beach.name);

  const heroImageSrc =
    beach.hasLiveCam && primaryCam?.snapshotUrl
      ? `${primaryCam.snapshotUrl}?t=${Math.floor(Date.now() / 60000)}`
      : beach.coverPhoto;

  const waterSummary =
    bundle.inshoreWaveM <= 0.25
      ? "Calm and flat like a swimming pool."
      : bundle.inshoreWaveM <= 0.5
      ? "Gentle nearshore ripples with easy swimming."
      : "Lively waves and breeze today (better for surfing or boogie boarding).";

  const seaweedSummary =
    bundle.effectiveSargassumScore <= 18
      ? "Clear of seaweed today."
      : bundle.effectiveSargassumScore <= 38
      ? "Light seaweed possible along the tideline; swimming water is clear."
      : "Trade winds may push seaweed ashore here today; check live cam or try a West Coast bay.";

  const toggleSection = (sec: "tides" | "details" | "food" | "report") => {
    setOpenSection((prev) => (prev === sec ? null : sec));
  };

  const handleShareBeach = async () => {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/?beach=${encodeURIComponent(beach.slug)}`
        : `https://www.bimbeachtracker.com/?beach=${encodeURIComponent(beach.slug)}`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${beach.name} · BIM Beach Tracker`,
          text: `Check live cameras, tides, and water conditions at ${beach.name} in Barbados:`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  const handleWhatsAppShare = () => {
    const status = plainStatusLabel(bundle).text;
    const waves = `${bundle.inshoreWaveM.toFixed(2)}m waves`;
    const seaweed =
      bundle.effectiveSargassumScore <= 15
        ? "clean water (no seaweed)"
        : `${bundle.effectiveSargassumScore}% sargassum`;
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/beach/${beach.slug}`
        : `https://www.bimbeachtracker.com/beach/${beach.slug}`;

    const text = `Barbados Beach Update for ${beach.name}:\n\n` +
      `* Status: ${status} (${waves}, ${seaweed})\n` +
      `* Coast: ${beach.coast} (${beach.parish})\n` +
      `* Next Tide: ${tideSchedule.nextTideSummary}\n\n` +
      `Check live cameras and marine conditions:\n${shareUrl}`;

    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank");
  };

  const windAnalysis = analyzeWindSurfaceEffect(
    beach,
    marine.windDirectionDeg,
    marine.windSpeedKmh
  );

  const handleSubmitCommunityReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingReport(true);
    try {
      const res = await fetch("/api/checkins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          beachSlug: beach.slug,
          reporterHandle: reportName.trim() || "Beachgoer",
          waterChop: reportWater,
          sargassumLevel: reportSeaweed,
          notes: reportNote.trim() || undefined,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.checkIn) {
          setRecentReports((prev) => [json.checkIn, ...prev].slice(0, 3));
        }
        setReportNote("");
        setReportSuccess(true);
        onReportSubmitted?.();
      }
    } catch {
      // Ignore transient offline error
    } finally {
      setIsSubmittingReport(false);
    }
  };

  return (
    <aside className="flex flex-col rounded-sm border border-white/15 bg-[#061220]/95 backdrop-blur-md shadow-2xl overflow-hidden">
      {/* 1. Live Camera / Photo Header */}
      <div className="relative aspect-[16/9] w-full bg-black overflow-hidden">
        <button
          type="button"
          onClick={() => setHeroZoomOpen(true)}
          aria-label={`Tap to zoom ${beach.name} image`}
          className="block h-full w-full cursor-zoom-in"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroImageSrc}
            alt={beach.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </button>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061220] via-[#061220]/40 to-transparent" />

        {beach.hasLiveCam && primaryCam ? (
          <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2">
            <span className="bg-slate-950/85 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300">
              ● Live Cam · {primaryHealth?.ageLabel || "Real-Time View"}
            </span>
            <button
              type="button"
              onClick={() => onOpenLiveCam(beach.slug)}
              className="bg-amber-300 hover:bg-amber-200 text-slate-950 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider transition shadow-lg"
            >
              {liveCameras.length > 1
                ? `View All ${liveCameras.length} Angles`
                : "Expand Full Screen"}
            </button>
          </div>
        ) : nearestCam ? (
          <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2">
            <span className="bg-slate-950/85 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-200">
              Live Marine Telemetry · {beach.coast} Coast
            </span>
            <button
              type="button"
              onClick={() => onOpenLiveCam(nearestCam.neighborBeach.slug)}
              className="bg-slate-950/90 hover:bg-amber-300 text-amber-300 hover:text-slate-950 border border-amber-300/40 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition shadow-lg"
            >
              Nearest Cam: {nearestCam.neighborBeach.name.replace(/\s*\([^)]*\)/g, "")} (
              {nearestCam.driveMins}m)
            </button>
          </div>
        ) : null}

        <div className="absolute inset-x-0 bottom-0 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300">
              {beach.parish} · {beach.coast} Coast
            </p>
            {userDist && (
              <span className="rounded-sm border border-cyan-300/40 bg-cyan-950/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                {userDist.shortBadge} from you
              </span>
            )}
          </div>
          <h2 className="mt-0.5 font-serif text-2xl sm:text-3xl font-bold text-white leading-tight">
            {beach.name}
          </h2>
          <p className="mt-1 text-sm font-bold">
            <span className={statusToneClass(plainStatusLabel(bundle).tone)}>
              {plainStatusLabel(bundle).text}
            </span>
            <span className="text-slate-300 font-medium">
              {" "}
              right now · {bundle.inshoreWaveM.toFixed(2)}m waves
            </span>
          </p>
          {beach.vibeTag && (
            <p className="mt-1 text-xs sm:text-sm text-cyan-200/90 font-light">
              {beach.vibeTag}
            </p>
          )}
          {!beach.hasLiveCam && fullBeach.photoAttribution && (
            <p className="mt-1 text-[10px] text-slate-400/90">
              {fullBeach.photoAttribution}
            </p>
          )}
        </div>
      </div>

      {/* 2. Clean 3-Second Snapshot + Drill-Down Accordions */}
      <div className="p-5 space-y-5">
        <p className="text-sm text-slate-200 leading-relaxed font-light">
          {beach.description}
        </p>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${beach.lat},${beach.lon}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm bg-amber-300 px-3.5 py-2.5 text-xs font-bold uppercase tracking-widest text-slate-950 transition hover:bg-amber-200"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>Directions</span>
          </a>

          {beach.hasLiveCam && primaryCam ? (
            <button
              type="button"
              onClick={() => onOpenLiveCam(beach.slug)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm border border-cyan-300/40 bg-cyan-950/40 px-3.5 py-2.5 text-xs font-bold uppercase tracking-widest text-cyan-100 transition hover:bg-cyan-900/50"
            >
              <Video className="h-3.5 w-3.5 text-amber-300" />
              <span>Live Cam ({liveCameras.length})</span>
            </button>
          ) : nearestCam ? (
            <button
              type="button"
              onClick={() => onOpenLiveCam(nearestCam.neighborBeach.slug)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm border border-cyan-300/40 bg-cyan-950/40 px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-100 transition hover:bg-cyan-900/50"
            >
              <Video className="h-3.5 w-3.5 text-amber-300" />
              <span>
                Nearest Cam ({nearestCam.driveMins}m)
              </span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleWhatsAppShare}
            title="Share live beach report via WhatsApp"
            className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-emerald-500/40 bg-emerald-950/40 px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-emerald-300 transition hover:bg-emerald-900/50 hover:border-emerald-400"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={handleShareBeach}
            title="Share direct link to this beach"
            className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-white/20 bg-white/5 px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-200 transition hover:border-amber-300 hover:text-amber-300"
          >
            {copiedShare ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>

        {/* At-a-Glance 3-Line Summary */}
        <div className="bg-[#040c16] border border-white/10 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex items-start justify-between gap-2">
            <span className="font-bold uppercase tracking-wider text-[11px] text-amber-300 shrink-0">
              Water Today:
            </span>
            <span className="text-right text-slate-100">{waterSummary}</span>
          </div>
          <div className="flex items-start justify-between gap-2 border-t border-white/5 pt-2">
            <span className="font-bold uppercase tracking-wider text-[11px] text-emerald-300 shrink-0">
              Seaweed Check:
            </span>
            <span className="text-right text-slate-200">{seaweedSummary}</span>
          </div>
          <div className="flex items-start justify-between gap-2 border-t border-white/5 pt-2">
            <span className="font-bold uppercase tracking-wider text-[11px] text-cyan-300 shrink-0">
              Next Tide:
            </span>
            <span className="text-right text-slate-200 font-medium">
              {tideSchedule.nextTideSummary}
            </span>
          </div>
        </div>

        {/* Wind Surface & Wave Groom Engine (Offshore vs Onshore) */}
        <div className="rounded-sm border border-white/10 bg-[#040e1b] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wind className="h-4 w-4 text-cyan-300" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                Wind &amp; Water Surface
              </span>
            </div>
            <span
              className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm border ${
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

        {/* 24-HOUR WAVE, WEATHER & 7-DAY COAST OUTLOOK */}
        {hourlyForecast && hourlyForecast.length > 0 && (
          <div className="rounded-sm border border-white/10 bg-[#040e1b] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-300" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  24-Hour Wave &amp; Weather Forecast
                </h3>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                {marine.weatherLabel && (
                  <span className="inline-flex items-center gap-1 rounded-sm border border-white/10 bg-white/5 px-2 py-0.5 text-amber-200">
                    <Sun className="h-3 w-3 text-amber-300" />
                    {marine.weatherLabel}
                  </span>
                )}
                {marine.airTempC !== undefined && (
                  <span className="text-slate-300">
                    {marine.airTempC.toFixed(0)}°C /{" "}
                    {Math.round((marine.airTempC * 9) / 5 + 32)}°F
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 pt-1 scrollbar-thin scrollbar-thumb-white/20">
              {hourlyForecast.slice(0, 16).map((pt, idx) => {
                const predM = predictInshoreWave(fullBeach, pt);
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

            {dailyForecast && dailyForecast.length > 0 && (
              <div className="pt-2 border-t border-white/10 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                    7-Day {beach.coast} Coast Outlook
                  </span>
                  <Link
                    href="/weather"
                    className="text-[10px] font-semibold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-2"
                  >
                    Full Island Weather ↗
                  </Link>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-white/20">
                  {dailyForecast.map((day) => (
                    <div
                      key={day.dateIso}
                      className="shrink-0 w-24 rounded-sm border border-white/10 bg-white/[0.03] p-2 text-center space-y-1"
                    >
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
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
                      <div className="text-[11px] text-amber-300 font-bold">
                        {Math.round(day.tempMaxC)}° / {Math.round(day.tempMinC)}°C
                      </div>
                      <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1">
                        <Droplets className="h-2.5 w-2.5 text-cyan-300" />
                        <span>{Math.round(day.rainChanceMaxPct)}%</span>
                        {day.waveHeightMaxM !== undefined && (
                          <span>· {day.waveHeightMaxM.toFixed(1)}m</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="text-[11px] text-slate-400 font-light">
              Predicted inshore wave height adjusted for reef protection and trade wind angle. Weather via Open-Meteo &amp; MET Norway.
            </p>
          </div>
        )}

        {/* Recent Community Reports Banner (if any submitted for this beach) */}
        {recentReports.length > 0 && (
          <div className="border-l-2 border-cyan-400 bg-cyan-950/20 pl-3.5 py-2.5 pr-3 space-y-1 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-300 block">
              Latest Beachgoer Report ({recentReports[0].astTimestampLabel})
            </span>
            <p className="text-slate-200">
              <strong>{recentReports[0].reporterHandle}:</strong>{" "}
              {recentReports[0].waterChop} water · {recentReports[0].sargassumLevel} seaweed
              {recentReports[0].notes ? `: "${recentReports[0].notes}"` : ""}
            </p>
          </div>
        )}

        {/* Nearby Calm Alternative if Wavy */}
        <PivotCard
          currentStatus={bundle.statusColor}
          pivot={bundle.pivotRecommendation}
          onSelectBeachSlug={onSelectBeachSlug}
        />

        {/* PROGRESSIVE DRILL-DOWN ACCORDIONS (Click to open details) */}
        <div className="border-t border-white/15 divide-y divide-white/10">
          {/* DRILL-DOWN 1: TODAY'S HIGH & LOW TIDE TABLE */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("tides")}
              className="w-full py-3.5 flex items-center justify-between text-left group"
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-white group-hover:text-amber-300 transition">
                  1. Today&apos;s High &amp; Low Tides ({tideSchedule.dateLabel})
                </span>
                <span className="block text-[11px] text-slate-400">
                  Tap to view full Barbados tide times &amp; heights
                </span>
              </div>
              <ChevronDown
                className={`h-4 w-4 text-amber-300 transition-transform ${
                  openSection === "tides" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openSection === "tides" && (
              <div className="pb-4 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-l border-white/15 bg-[#040c16]">
                  {tideSchedule.events.map((ev, idx) => (
                    <div
                      key={idx}
                      className="border-r border-b border-white/15 p-3 text-center"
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

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>
                    Sunrise: <strong className="text-slate-200">{tideSchedule.sunrise}</strong> · Sunset:{" "}
                    <strong className="text-slate-200">{tideSchedule.sunset}</strong>
                  </span>
                  <a
                    href={tideSchedule.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-300 hover:text-amber-300 underline underline-offset-4"
                  >
                    Source: TideTime.org Barbados ↗
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* DRILL-DOWN 2: WIND, SWELL & BEACH AMENITIES */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("details")}
              className="w-full py-3.5 flex items-center justify-between text-left group"
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-white group-hover:text-amber-300 transition">
                  2. Wind, Waves &amp; Beach Facilities
                </span>
                <span className="block text-[11px] text-slate-400">
                  Parking, shade, restrooms, and marine conditions
                </span>
              </div>
              <ChevronDown
                className={`h-4 w-4 text-amber-300 transition-transform ${
                  openSection === "details" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openSection === "details" && (
              <div className="pb-4 space-y-3 text-xs text-slate-300">
                <div className="grid grid-cols-2 gap-2.5 bg-[#040c16] p-3 border border-white/10">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                      Nearshore Wave Height
                    </span>
                    <span className="text-sm font-bold text-white">
                      {bundle.inshoreWaveM.toFixed(2)}m ({bundle.inshoreChop})
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                      Trade Breeze &amp; Water Temp
                    </span>
                    <span className="text-sm font-bold text-white">
                      {Math.round(marine.windSpeedKmh)} km/h {bundle.compassWindLabel} ·{" "}
                      {(marine.waterTempC ?? 28.4).toFixed(1)}°C (
                      {Math.round(((marine.waterTempC ?? 28.4) * 9) / 5 + 32)}°F)
                    </span>
                  </div>
                  {(marine.airTempC !== undefined ||
                    marine.windGustsKmh !== undefined ||
                    marine.uvIndex !== undefined ||
                    marine.weatherLabel !== undefined) && (
                    <>
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                          Sky, Air Temp &amp; UV
                        </span>
                        <span className="text-sm font-bold text-white">
                          {marine.weatherLabel ? `${marine.weatherLabel} · ` : ""}
                          {marine.airTempC !== undefined
                            ? `${marine.airTempC.toFixed(1)}°C (${Math.round(
                                (marine.airTempC * 9) / 5 + 32
                              )}°F)`
                            : "Warm Coastal"}
                          {marine.feelsLikeC !== undefined
                            ? ` · Feels ${marine.feelsLikeC.toFixed(0)}°C`
                            : ""}
                          {marine.uvIndex !== undefined
                            ? ` · UV ${marine.uvIndex.toFixed(1)}`
                            : ""}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                          Humidity, Rain &amp; Gusts
                        </span>
                        <span className="text-sm font-bold text-white">
                          {marine.humidityPct !== undefined
                            ? `${Math.round(marine.humidityPct)}% RH`
                            : "Tropical"}
                          {marine.precipitationMm !== undefined && marine.precipitationMm > 0
                            ? ` · ${marine.precipitationMm.toFixed(1)}mm rain`
                            : " · Dry"}
                          {marine.windGustsKmh !== undefined
                            ? ` · Gusts ${Math.round(marine.windGustsKmh)} km/h`
                            : ""}
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {beach.bestFor && beach.bestFor.length > 0 && (
                  <p>
                    <strong className="text-amber-300 uppercase tracking-wider text-[11px]">
                      Best For:{" "}
                    </strong>
                    {beach.bestFor.join(" · ")}
                  </p>
                )}
                {beach.amenities && beach.amenities.length > 0 && (
                  <p>
                    <strong className="text-cyan-300 uppercase tracking-wider text-[11px]">
                      Facilities on Site:{" "}
                    </strong>
                    {beach.amenities.join(" · ")}
                  </p>
                )}

                <div className="pt-1">
                  <Link
                    href={`/beach/${beach.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
                  >
                    <span>Open Standalone {beach.name} Page</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* DRILL-DOWN 3: LOCAL BUSINESS SPOTLIGHT & SPONSORSHIP */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("food")}
              className="w-full py-3.5 flex items-center justify-between text-left group"
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-white group-hover:text-amber-300 transition">
                  3. Local Business Spotlight · Sponsor This Beach
                </span>
                <span className="block text-[11px] text-amber-200/80">
                  {partner.isSponsored
                    ? partner.partnerName
                    : "Empty sponsor slot available · Rent this space"}
                </span>
              </div>
              <ChevronDown
                className={`h-4 w-4 text-amber-300 transition-transform ${
                  openSection === "food" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openSection === "food" && (
              <div className="pb-4 space-y-3">
                <div className="bg-[#040c16] border border-dashed border-amber-300/35 p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-amber-300">
                    <span>
                      {partner.isSponsored
                        ? partner.category
                        : "Empty Sponsor Slot · Rent This Space"}
                    </span>
                    <Link
                      href="/sponsor"
                      className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
                    >
                      Rates &amp; Payment Info
                    </Link>
                  </div>
                  <div className="flex items-start gap-3">
                    {partner.logoUrl && (
                      <div className="h-14 w-16 shrink-0 rounded-sm bg-white p-1.5 flex items-center justify-center ring-1 ring-inset ring-slate-900/10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={partner.logoUrl}
                          alt={partner.partnerName}
                          className="max-h-11 max-w-full object-contain"
                        />
                      </div>
                    )}
                    <div className="space-y-1">
                      <h4 className="font-serif text-lg font-bold text-white">
                        {partner.headline}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed font-light">
                        {partner.perkOffer}
                      </p>
                    </div>
                  </div>
                  <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                    {partner.priceHint && (
                      <span className="text-[11px] font-semibold text-amber-200">
                        {partner.priceHint}
                      </span>
                    )}
                    {partner.isSponsored ? (
                      <a
                        href={buildPartnerOutUrl(partner.beachSlug, `panel_${beach.slug}`)}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        onClick={() =>
                          trackPartnerClickClient(partner.beachSlug, `panel_${beach.slug}`)
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
                      >
                        <span>{partner.ctaLabel}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href="/sponsor"
                          className="text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
                        >
                          Rent This Space →
                        </Link>
                        <span className="text-slate-500">·</span>
                        <button
                          type="button"
                          onClick={() => onOpenSponsorModal(beach.slug)}
                          className="text-xs font-bold uppercase tracking-wider text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
                        >
                          Quick Inquiry
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* DRILL-DOWN 4: QUICK 2-TAP "I'M AT THE BEACH" COMMUNITY REPORT */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("report")}
              className="w-full py-3.5 flex items-center justify-between text-left group"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-cyan-300 group-hover:text-amber-300 transition">
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  <span>4. At {beach.name} Now? Post a Quick Update</span>
                </span>
                <span className="block text-[11px] text-slate-400">
                  Help fellow beachgoers with a 5-second water &amp; seaweed check
                </span>
              </div>
              <ChevronDown
                className={`h-4 w-4 text-amber-300 transition-transform ${
                  openSection === "report" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openSection === "report" && (
              <form
                onSubmit={handleSubmitCommunityReport}
                className="pb-4 space-y-3 text-xs"
              >
                <div className="bg-[#040c16] border border-white/10 p-4 space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-1.5">
                      How is the water right now?
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { val: "Glassy", label: "Calm / Pool" },
                          { val: "Light Ripple", label: "Gentle Waves" },
                          { val: "Moderate Chop", label: "Wavy / Rough" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => setReportWater(opt.val)}
                          className={`py-2 px-2 text-[11px] font-semibold border transition ${
                            reportWater === opt.val
                              ? "border-amber-300 bg-amber-300/15 text-white"
                              : "border-white/15 bg-white/5 text-slate-300 hover:text-white"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                      How is the seaweed (sargassum)?
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { val: "None (0%)", label: "Clear" },
                          { val: "Light Trace", label: "Light Patch" },
                          { val: "Heavy Blanket", label: "Lots of Seaweed" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => setReportSeaweed(opt.val)}
                          className={`py-2 px-2 text-[11px] font-semibold border transition ${
                            reportSeaweed === opt.val
                              ? "border-emerald-300 bg-emerald-400/15 text-white"
                              : "border-white/15 bg-white/5 text-slate-300 hover:text-white"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={reportName}
                      onChange={(e) => setReportName(e.target.value)}
                      placeholder="Your name (optional)"
                      className="rounded-sm border border-white/15 bg-[#071526] px-2.5 py-2 text-xs text-white placeholder-slate-400"
                    />
                    <input
                      type="text"
                      value={reportNote}
                      onChange={(e) => setReportNote(e.target.value)}
                      placeholder="Short note (e.g. Turtles out, Cuzz's open)"
                      className="sm:col-span-2 rounded-sm border border-white/15 bg-[#071526] px-2.5 py-2 text-xs text-white placeholder-slate-400"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    {reportSuccess ? (
                      <span className="text-emerald-300 font-semibold">
                        ✓ Thanks! Your live beach update is now posted.
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        Updates this beach immediately for everyone
                      </span>
                    )}
                    <button
                      type="submit"
                      disabled={isSubmittingReport}
                      className="rounded-sm bg-amber-300 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-200 transition disabled:opacity-50"
                    >
                      {isSubmittingReport ? "Posting..." : "Post Beach Update"}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Non-Intrusive Contextual Travel Affiliates (Gracefully hidden when unconfigured) */}
        <BeachAffiliateStrip beach={beach} compact />
      </div>

      <ImageLightboxModal
        isOpen={heroZoomOpen}
        imageUrl={heroImageSrc}
        title={beach.name}
        subtitle={
          beach.hasLiveCam && primaryCam
            ? `${primaryCam.name} · ${primaryCam.provider}`
            : `${beach.parish} · ${beach.coast} Coast`
        }
        onClose={() => setHeroZoomOpen(false)}
      />
    </aside>
  );
}
