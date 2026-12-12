import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { buildPartnerOutUrl } from "@/lib/sponsors";

export default function SiteFooter() {
  return (
    <footer className="relative z-20 border-t border-white/15 bg-[#020912]/95 backdrop-blur-md mt-12">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand & Mission */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/bim-beach-tracker-logo.png"
                alt="BIM Beach Tracker Logo"
                className="h-8 w-8 rounded-full border border-cyan-400/35 object-cover shrink-0"
              />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-200">
                BIM Beach Tracker
              </span>
            </div>
            <p className="text-xs text-slate-300 font-light leading-relaxed">
              100% free real-time Barbados coastal guide covering 46 beaches, 40+ live webcams, tides, and nearshore wave conditions. Built by Digital Dads LLC.
            </p>
            <p className="text-[11px] text-emerald-300 font-medium">
              Official Sponsor of{" "}
              <a
                href={buildPartnerOutUrl("keep-barbados-clean", "footer")}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-emerald-200"
              >
                www.keepbarbadosclean.com
              </a>
            </p>
          </div>

          {/* Pages */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">
              Explore Pages
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <Link href="/" className="hover:text-white transition">
                  Live Map &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/weather" className="hover:text-white transition">
                  Barbados Beach Weather &amp; 7-Day Forecast
                </Link>
              </li>
              <li>
                <Link href="/cameras" className="hover:text-white transition">
                  Live Beach Webcams
                </Link>
              </li>
              <li>
                <Link href="/beaches" className="hover:text-white transition">
                  All 46 Beaches Directory
                </Link>
              </li>
              <li>
                <Link href="/guides" className="hover:text-white transition">
                  Barbados Beach Guides
                </Link>
              </li>
              <li>
                <Link href="/partners" className="hover:text-white transition">
                  Featured Barbados Partners
                </Link>
              </li>
              <li>
                <Link href="/sponsor" className="hover:text-white transition">
                  Sponsor a Beach (From BDS $30/wk)
                </Link>
              </li>
            </ul>
          </div>

          {/* Data & Plain-English Legal */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">
              Data &amp; Simple Terms
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <Link href="/terms" className="hover:text-white transition">
                  Simple Terms &amp; Data Sources
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition">
                  Privacy &amp; How We Handle Data
                </Link>
              </li>
            </ul>
            <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
              Marine &amp; weather feeds from Open-Meteo, tides from TideTime.org, and coastal webcams from Barbados NCC/IWCP &amp; local partners.
            </p>
          </div>

          {/* Contact & Story */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">
              Contact &amp; Community
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <a
                  href="https://wa.me/12468508210"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-emerald-300 transition"
                >
                  <span>WhatsApp: +1 (246) 850-8210</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="mailto:ryanb@digital-dads-llc.com"
                  className="hover:text-white transition"
                >
                  ryanb@digital-dads-llc.com
                </a>
              </li>
              <li>
                <a
                  href="https://www.digital-dads-llc.com/news/why-i-built-bim-beach-tracker"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-amber-300 transition"
                >
                  <span>Why We Built BimBeachTracker</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-slate-400">
          <p>
            BimBeachTracker.com · Free Public Coastal Guide for Barbados · Operated by Digital Dads LLC
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/terms" className="hover:text-slate-200 underline underline-offset-4">
              Terms &amp; Data Sources
            </Link>
            <Link href="/privacy" className="hover:text-slate-200 underline underline-offset-4">
              Privacy Policy
            </Link>
            <Link href="/sponsor" className="hover:text-amber-300 underline underline-offset-4">
              Advertise
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
