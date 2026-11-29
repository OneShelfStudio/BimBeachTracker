"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, X, ZoomIn, ZoomOut } from "lucide-react";

interface ImageLightboxModalProps {
  isOpen: boolean;
  imageUrl: string;
  title: string;
  subtitle?: string;
  onClose: () => void;
}

export default function ImageLightboxModal({
  isOpen,
  imageUrl,
  title,
  subtitle,
  onClose,
}: ImageLightboxModalProps) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setZoomed(false);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !imageUrl) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col justify-between bg-black/95 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Zoomed view: ${title}`}
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between gap-3 border-b border-white/15 bg-[#040c16]/95 px-4 py-3 sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300 truncate">
            {subtitle || "Coastal Webcam Snapshot"}
          </p>
          <h3 className="font-serif text-base sm:text-xl font-bold text-white truncate">
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-white/5 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 hover:bg-white/10 transition"
          >
            {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
            <span className="hidden sm:inline">{zoomed ? "Reset Zoom" : "Zoom In"}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close zoomed image"
            className="inline-flex items-center gap-1.5 rounded-sm bg-amber-300 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-200 transition"
          >
            <X className="h-4 w-4" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Center Zoomable Image */}
      <div
        className="flex-1 overflow-auto flex items-center justify-center p-3 sm:p-6"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={title}
          onClick={(e) => {
            e.stopPropagation();
            setZoomed((z) => !z);
          }}
          className={`rounded-sm border border-white/15 shadow-2xl transition-transform duration-200 ${
            zoomed
              ? "max-h-none w-full max-w-6xl scale-125 sm:scale-150 cursor-zoom-out"
              : "max-h-[72vh] w-auto max-w-full object-contain cursor-zoom-in"
          }`}
        />
      </div>

      {/* Bottom Bar: NCC Government Disclaimer + Mobile-Friendly Back/Close */}
      <div
        className="border-t border-white/15 bg-[#040c16]/95 px-4 py-3.5 sm:px-6 space-y-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed max-w-4xl mx-auto text-center">
          <strong className="text-amber-300 font-semibold">Webcam Ownership Notice:</strong>{" "}
          BimBeachTracker does not own or operate these coastal webcam feeds. For issues, outages, or inquiries regarding individual public beach cameras, please contact the{" "}
          <strong className="text-white">National Conservation Commission (NCC)</strong> of Barbados at{" "}
          <a href="tel:+12465360617" className="text-cyan-300 underline underline-offset-2">
            (246) 536-0617
          </a>
          ,{" "}
          <a href="mailto:ncc@ncc.gov.bb" className="text-cyan-300 underline underline-offset-2">
            ncc@ncc.gov.bb
          </a>
          , or{" "}
          <a
            href="https://www.nccbarbados.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-cyan-300 underline underline-offset-2"
          >
            <span>www.nccbarbados.com</span>
            <ExternalLink className="h-2.5 w-2.5" />
          </a>
          .
        </p>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-sm border border-white/25 bg-white/10 px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-white/20 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back / Close Image</span>
          </button>
        </div>
      </div>
    </div>
  );
}
