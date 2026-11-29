"use client";

import { useState } from "react";
import { Heart, ExternalLink } from "lucide-react";

const PRESET_AMOUNTS = [5, 15, 25, 50];

export default function DonateSupportCard() {
  const [selectedAmount, setSelectedAmount] = useState<number>(15);
  const [customInput, setCustomInput] = useState<string>("15");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePreset = (amt: number) => {
    setSelectedAmount(amt);
    setCustomInput(String(amt));
    setErrorMsg(null);
  };

  const handleCustomChange = (val: string) => {
    setCustomInput(val);
    const num = Number(val);
    if (Number.isFinite(num) && num > 0) {
      setSelectedAmount(num);
    }
    setErrorMsg(null);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountUsd = Number(customInput);
    if (!Number.isFinite(amountUsd) || amountUsd < 2 || amountUsd > 1000) {
      setErrorMsg("Please enter an amount between $2 and $1,000 USD.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountUsd }),
      });
      const json = await res.json();
      if (!res.ok || !json.url) {
        setErrorMsg(json.error || "Unable to start Stripe checkout right now.");
        setLoading(false);
        return;
      }
      window.location.href = json.url;
    } catch {
      setErrorMsg("Network error connecting to Stripe. Please try again.");
      setLoading(false);
    }
  };

  return (
    <section
      aria-label="Support BIM Beach Tracker"
      className="rounded-sm border border-cyan-400/35 bg-[#061424]/95 p-6 sm:p-8 space-y-5 shadow-xl"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-300">
            <Heart className="h-3.5 w-3.5 text-amber-300" />
            <span>Support BIM Beach Tracker Directly</span>
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-snug">
            Help Keep Live Beach Conditions Free for Barbados
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
            To support our site and these efforts directly, you can contribute any amount below.{" "}
            <strong className="text-white font-medium">
              BIM Beach Tracker is privately funded and operated (not a non-profit or tax-exempt charity)
            </strong>
            ; every contribution goes straight toward server hosting, live marine APIs, and keeping this tool 100% free with zero paywalls.
          </p>
        </div>

        <form onSubmit={handleCheckout} className="w-full lg:w-96 shrink-0 space-y-3">
          <div className="grid grid-cols-4 gap-2">
            {PRESET_AMOUNTS.map((amt) => {
              const active = Number(customInput) === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handlePreset(amt)}
                  className={`rounded-sm border py-2 text-xs font-bold transition ${
                    active
                      ? "border-amber-300 bg-amber-300 text-slate-950"
                      : "border-white/20 bg-[#040c16] text-slate-200 hover:border-amber-300/60"
                  }`}
                >
                  ${amt}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                $
              </span>
              <input
                type="number"
                min={2}
                max={1000}
                step="1"
                value={customInput}
                onChange={(e) => handleCustomChange(e.target.value)}
                aria-label="Custom contribution amount in USD"
                placeholder="Custom USD"
                className="w-full rounded-sm border border-white/20 bg-[#040c16] pl-7 pr-12 py-2.5 text-sm font-semibold text-white focus:border-amber-300 focus:outline-none"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                USD
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-sm bg-amber-300 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-200 transition disabled:opacity-50"
            >
              <span>{loading ? "Opening..." : `Donate $${Number(selectedAmount) || 15}`}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>

          {errorMsg && (
            <p className="text-xs text-rose-300 font-medium">{errorMsg}</p>
          )}
        </form>
      </div>
    </section>
  );
}
