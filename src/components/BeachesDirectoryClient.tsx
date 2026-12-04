"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LocateFixed, Search, Video } from "lucide-react";
import { IslandTelemetryPayload } from "@/lib/openMeteo";
import { getCamerasForBeach, setStaleCameraIds } from "@/lib/cameras";
import { estimateUserDistanceAndDrive, haversineDistanceKm } from "@/lib/pivot";
import { plainStatusLabel, statusToneClass } from "@/lib/scoring";
import { useUserLocation } from "@/lib/useUserLocation";

interface BeachesDirectoryClientProps {
  data: IslandTelemetryPayload;
}

export default function BeachesDirectoryClient({ data }: BeachesDirectoryClientProps) {
  setStaleCameraIds(data.staleCameraIds);
  const [search, setSearch] = useState("");
  const [coastFilter, setCoastFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"swim" | "closest" | "name">("swim");
  const { status, coords, isLocal, isRemote, requestLocation } = useUserLocation();

  useEffect(() => {
    if (isLocal && coords && sortBy === "swim") {
      // Keep user's default unless they clicked Closest, or let them switch freely
    }
  }, [isLocal, coords, sortBy]);

  const filtered = data.beaches
    .filter((b) => {
      if (coastFilter !== "All" && b.beach.coast !== coastFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          b.beach.name.toLowerCase().includes(q) ||
          b.beach.parish.toLowerCase().includes(q) ||
          b.beach.coast.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "closest" && isLocal && coords) {
        const da = haversineDistanceKm(coords.lat, coords.lon, a.beach.lat, a.beach.lon);
        const db = haversineDistanceKm(coords.lat, coords.lon, b.beach.lat, b.beach.lon);
        return da - db;
      }
      if (sortBy === "swim") return b.swimScore - a.swimScore;
      return a.beach.name.localeCompare(b.beach.name);
    });

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/15 pb-5">
        <div className="flex flex-wrap items-center gap-2">
          {["All", "West", "South", "East/Southeast", "North"].map((coast) => (
            <button
              key={coast}
              type="button"
              onClick={() => setCoastFilter(coast)}
              className={`px-3 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition ${
                coastFilter === coast
                  ? "bg-amber-300 text-slate-950"
                  : "bg-white/5 text-slate-300 hover:text-white border border-white/10"
              }`}
            >
              {coast === "All"
                ? "All Coasts"
                : coast === "East/Southeast"
                ? "East"
                : coast}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (!isLocal) {
                requestLocation();
              }
              setSortBy("closest");
            }}
            className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-bold uppercase tracking-wider transition ${
              isLocal
                ? "border-emerald-400/40 bg-emerald-950/40 text-emerald-300"
                : "border-cyan-400/40 bg-cyan-950/30 text-cyan-200 hover:bg-cyan-900/40"
            }`}
          >
            <LocateFixed className="h-3.5 w-3.5" />
            <span>
              {status === "locating"
                ? "Locating..."
                : isLocal
                ? "Location Active"
                : isRemote
                ? "Outside Barbados"
                : "Use My Location"}
            </span>
          </button>

          <div className="relative flex-1 sm:flex-initial">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search beach or parish..."
              className="w-full sm:w-64 rounded-sm border border-white/20 bg-[#061220] pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-amber-300 focus:outline-none"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => {
              const next = e.target.value as "swim" | "closest" | "name";
              if (next === "closest" && !isLocal) {
                requestLocation();
              }
              setSortBy(next);
            }}
            aria-label="Sort beaches"
            className="rounded-sm border border-white/20 bg-[#061220] px-3 py-2 text-xs font-semibold text-white focus:border-amber-300 focus:outline-none"
          >
            <option value="swim">Calmest First (Swim Score)</option>
            <option value="closest">Closest to Me</option>
            <option value="name">Alphabetical (A to Z)</option>
          </select>
        </div>
      </div>

      {/* Beach Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => {
          const cams = getCamerasForBeach(item.beach.slug);
          const status = plainStatusLabel(item);
          const tone = statusToneClass(status.tone);
          const dist =
            isLocal && coords
              ? estimateUserDistanceAndDrive(coords.lat, coords.lon, item.beach.lat, item.beach.lon)
              : null;

          return (
            <Link
              key={item.beach.slug}
              href={`/beach/${item.beach.slug}`}
              className="group flex flex-col justify-between rounded-sm border border-white/15 bg-[#061220]/95 p-5 space-y-4 transition hover:border-amber-300/60"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-widest">
                  <span className="text-cyan-300">
                    {item.beach.parish} · {item.beach.coast}
                  </span>
                  <span className={`px-2 py-0.5 border ${tone}`}>
                    {status.text}
                  </span>
                </div>

                <h2 className="font-serif text-xl font-bold text-white group-hover:text-amber-300 transition">
                  {item.beach.name}
                </h2>
                {dist && (
                  <span className="inline-block rounded-sm border border-cyan-400/30 bg-cyan-950/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                    {dist.shortBadge} from you
                  </span>
                )}
                <p className="text-xs text-slate-300 font-light line-clamp-2">
                  {item.beach.tagline}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3 text-slate-200">
                  <span>
                    Waves: <strong className="text-white">{item.inshoreWaveM.toFixed(2)}m</strong>
                  </span>
                  <span>
                    Swim: <strong className="text-amber-300">{item.swimScore}/100</strong>
                  </span>
                </div>
                {cams.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    <Video className="h-3 w-3" />
                    <span>{cams.length} Cam</span>
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
