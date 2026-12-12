"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { track } from "@vercel/analytics";
import { buildPartnerOutUrl } from "@/lib/sponsors";

const NAV_LINKS = [
  { href: "/", label: "Live Map" },
  { href: "/weather", label: "Weather" },
  { href: "/cameras", label: "Live Cams" },
  { href: "/beaches", label: "All 46 Beaches" },
  { href: "/guides", label: "Guides" },
  { href: "/partners", label: "Partners" },
  { href: "/sponsor", label: "Sponsor" },
];

export default function SiteNav() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#030d18]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 group"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/bim-beach-tracker-logo.png"
            alt="BIM Beach Tracker Logo"
            className="h-8 w-8 rounded-full border border-cyan-400/35 object-cover shrink-0 shadow-sm group-hover:border-amber-300 transition"
          />
          <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-cyan-200 group-hover:text-white transition">
            BIM Beach Tracker
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-1 lg:gap-2"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-sm text-xs font-bold uppercase tracking-[0.16em] transition ${
                  active
                    ? "bg-amber-300/15 text-amber-300 border border-amber-300/35"
                    : "text-slate-300 hover:text-white hover:bg-white/5 border border-transparent"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <a
            href={buildPartnerOutUrl("keep-barbados-clean", "nav_desktop")}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              track("partner_click", {
                partner: "keep-barbados-clean",
                source: "nav_desktop",
              })
            }
            className="ml-2 px-3 py-2 rounded-sm border border-emerald-400/35 bg-emerald-400/10 text-[11px] font-bold uppercase tracking-wider text-emerald-300 hover:bg-emerald-400/20 transition"
          >
            KeepBarbadosClean.com
          </a>
        </nav>

        {/* Mobile Hamburger Button */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/sponsor"
            className="px-2.5 py-1.5 rounded-sm bg-amber-300 text-slate-950 text-[10px] font-bold uppercase tracking-wider"
          >
            Sponsor
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/20 bg-white/5 text-white hover:bg-white/10 transition"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-white/10 bg-[#04101d] px-4 py-4 space-y-2"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block w-full px-4 py-3 rounded-sm text-sm font-bold uppercase tracking-wider transition ${
                  active
                    ? "bg-amber-300 text-slate-950"
                    : "bg-white/5 text-slate-100 hover:bg-white/10 border border-white/10"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <a
            href={buildPartnerOutUrl("keep-barbados-clean", "nav_mobile")}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              track("partner_click", {
                partner: "keep-barbados-clean",
                source: "nav_mobile",
              });
              setMobileOpen(false);
            }}
            className="block w-full px-4 py-3 rounded-sm border border-emerald-400/40 bg-emerald-400/10 text-sm font-bold uppercase tracking-wider text-emerald-300"
          >
            Official Sponsor: KeepBarbadosClean.com ↗
          </a>
        </nav>
      )}
    </header>
  );
}
