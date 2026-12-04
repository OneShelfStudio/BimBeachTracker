"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyPitchButtonProps {
  pitchText: string;
}

export default function CopyPitchButton({ pitchText }: CopyPitchButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pitchText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center justify-center gap-2 rounded-sm border border-cyan-300/50 bg-cyan-950/40 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-cyan-200 hover:bg-cyan-900/50 transition"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-300" />
          <span>Copied Pitch Summary!</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span>Copy Sponsor Pitch</span>
        </>
      )}
    </button>
  );
}
