"use client";

import { useState } from "react";
import Link from "next/link";
import { Maximize2, Video } from "lucide-react";
import { IslandTelemetryPayload } from "@/lib/openMeteo";
import { getCamerasForBeach, setStaleCameraIds } from "@/lib/cameras";
import { plainStatusLabel, statusToneClass } from "@/lib/scoring";
import CamHUDModal from "./CamHUDModal";
import ImageLightboxModal from "./ImageLightboxModal";

interface CamerasDirectoryClientProps {
  data: IslandTelemetryPayload;
}

export default function CamerasDirectoryClient({ data }: CamerasDirectoryClientProps) {
  setStaleCameraIds(data.staleCameraIds);
  const [coastFilter, setCoastFilter] = useState<string>("All");
  const [camModalSlug, setCamModalSlug] = useState<string | null>(null);
  const [zoomCam, setZoomCam] = useState<{ url: string; title: string; subtitle: string } | null>(null);

  const camBeaches = data.beaches.filter((b) => {
    const cams = getCamerasForBeach(b.beach.slug);
    if (cams.length === 0) return false;
    if (coastFilter !== "All" && b.beach.coast !== coastFilter) return false;
    return true;
  });

  const camCacheBust = Math.floor(new Date(data.generatedAtIso).getTime() / 60000);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 border-b border-white/15 pb-4">
        {["All", "West", "South", "East/Southeast", "North"].map((coast) => (
          <button
            key={coast}
            type="button"
            onClick={() => setCoastFilter(coast)}
            className={`px-3.5 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition ${
              coastFilter === coast
                ? "bg-amber-300 text-slate-950"
                : "bg-white/5 text-slate-300 hover:text-white border border-white/10"
            }`}
          >
            {coast === "All"
              ? "All Coasts"
              : coast === "East/Southeast"
              ? "East Coast"
              : `${coast} Coast`}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {camBeaches.map((item) => {
          const cams = getCamerasForBeach(item.beach.slug);
          const primaryCam = cams[0];
          const status = plainStatusLabel(item);
          const tone = statusToneClass(status.tone);

          return (
            <article
              key={item.beach.slug}
              className="flex flex-col justify-between overflow-hidden rounded-sm border border-white/15 bg-[#061220] transition hover:border-amber-300/60"
            >
              <div>
                <div className="relative aspect-video w-full bg-black">
                  <button
                    type="button"
                    onClick={() =>
                      setZoomCam({
                        url: `${primaryCam.snapshotUrl}?t=${camCacheBust}`,
                        title: item.beach.name,
                        subtitle: `${primaryCam.name} · ${primaryCam.provider}`,
                      })
                    }
                    aria-label={`Tap to zoom ${item.beach.name} webcam`}
                    className="group block h-full w-full cursor-zoom-in"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`${primaryCam.snapshotUrl}?t=${camCacheBust}`}
                      alt={primaryCam.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-sm bg-black/80 border border-white/20 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white group-hover:border-amber-300 group-hover:text-amber-300 transition">
                      <Maximize2 className="h-3 w-3" />
                      <span>Zoom</span>
                    </span>
                  </button>
                  <span className="pointer-events-none absolute top-3 left-3 bg-black/80 border border-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                    ● Live ({cams.length} {cams.length === 1 ? "Angle" : "Angles"})
                  </span>
                  <span
                    className={`pointer-events-none absolute top-3 right-3 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border ${tone}`}
                  >
                    {status.text}
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-300">
                    {item.beach.parish} · {item.beach.coast} Coast
                  </p>
                  <h2 className="font-serif text-xl font-bold text-white">
                    {item.beach.name}
                  </h2>
                  <p className="text-xs text-slate-300">
                    Inshore Waves: <strong className="text-white">{item.inshoreWaveM.toFixed(2)}m</strong> ({item.inshoreChop}) · Swim Score: <strong className="text-amber-300">{item.swimScore}/100</strong>
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setCamModalSlug(item.beach.slug)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm bg-amber-300 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-200 transition"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>Open Live Cam</span>
                </button>
                <Link
                  href={`/beach/${item.beach.slug}`}
                  className="rounded-sm border border-white/25 px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-200 hover:border-white hover:text-white transition"
                >
                  Beach Guide
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {camModalSlug && (
        <CamHUDModal
          bundle={data.beaches.find((b) => b.beach.slug === camModalSlug) || data.beaches[0]}
          onClose={() => setCamModalSlug(null)}
        />
      )}

      <div className="rounded-sm border border-white/10 bg-[#040c16] p-4 text-xs text-slate-300 leading-relaxed">
        <strong className="text-amber-300">Webcam Ownership Disclaimer:</strong> BimBeachTracker does not own or operate these coastal webcam streams or images. For technical issues, outages, or inquiries regarding individual government beach cameras, please contact the Barbados National Conservation Commission (NCC) at (246) 536-0617, ncc@ncc.gov.bb, or www.nccbarbados.com.
      </div>

      <ImageLightboxModal
        isOpen={Boolean(zoomCam)}
        imageUrl={zoomCam?.url || ""}
        title={zoomCam?.title || ""}
        subtitle={zoomCam?.subtitle}
        onClose={() => setZoomCam(null)}
      />
    </div>
  );
}
