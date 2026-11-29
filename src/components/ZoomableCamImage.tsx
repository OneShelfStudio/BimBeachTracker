"use client";

import { useState } from "react";
import { Maximize2 } from "lucide-react";
import ImageLightboxModal from "./ImageLightboxModal";

interface ZoomableCamImageProps {
  src: string;
  alt: string;
  title: string;
  subtitle?: string;
}

export default function ZoomableCamImage({
  src,
  alt,
  title,
  subtitle,
}: ZoomableCamImageProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Tap to zoom ${title}`}
        className="group relative block aspect-video w-full bg-black overflow-hidden text-left cursor-zoom-in"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
        />
        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-sm bg-black/80 border border-white/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white group-hover:border-amber-300 group-hover:text-amber-300 transition">
          <Maximize2 className="h-3 w-3" />
          <span>Tap to Zoom</span>
        </span>
      </button>

      <ImageLightboxModal
        isOpen={open}
        imageUrl={src}
        title={title}
        subtitle={subtitle}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
