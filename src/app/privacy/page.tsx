import { Metadata } from "next";
import Link from "next/link";
import OceanBackground from "@/components/OceanBackground";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy & How We Handle Data | BimBeachTracker",
  description:
    "Plain-English privacy policy explaining how BimBeachTracker.com handles optional GPS location, analytics, and community check-ins.",
  alternates: {
    canonical: "https://www.bimbeachtracker.com/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <div className="relative min-h-screen bg-[#030d18] text-slate-100 overflow-x-hidden">
      <OceanBackground />
      <SiteNav />

      <main className="relative z-10 mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        <section className="space-y-3 border-b border-white/15 pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
            Simple Privacy Promise
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-tight">
            Privacy &amp; How We Handle Data
          </h1>
          <p className="text-sm sm:text-base text-slate-300 font-light leading-relaxed">
            We built BimBeachTracker to be a clean, helpful tool for Barbados, not a data-harvesting app. Here is everything we collect (and mostly what we do not collect) in plain English.
          </p>
        </section>

        <section className="rounded-sm border border-white/15 bg-[#061220]/95 p-6 sm:p-8 space-y-5 text-sm text-slate-300 font-light leading-relaxed">
          <div className="space-y-1.5">
            <h2 className="font-serif text-xl font-bold text-white">
              1. No Accounts, No Logins, No Personal Profiles
            </h2>
            <p>
              You never have to sign up, enter an email address, or create a password to view any beach condition, forecast, or live webcam on BimBeachTracker.com.
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-serif text-xl font-bold text-white">
              2. Optional GPS Location (&quot;Find Calmest Beach Near Me&quot;)
            </h2>
            <p>
              If you tap the button to find the calmest beach near you, your browser asks permission for your location. That calculation runs directly on your device to measure distance to Barbados beaches. We do not store your GPS coordinates on our servers, track where you travel, or sell location data.
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-serif text-xl font-bold text-white">
              3. Optional Community Beach Reports
            </h2>
            <p>
              If you choose to submit a quick beach check-in (such as &quot;Water is clear&quot; or &quot;Light seaweed&quot;), only the beach name, your selected condition tag, and the time are displayed to help other visitors.
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-serif text-xl font-bold text-white">
              4. Basic Traffic Analytics &amp; Ads
            </h2>
            <p>
              We use privacy-friendly <strong className="text-white">Vercel Web Analytics</strong> to see general page traffic (for example, how many people checked Pebbles Beach today) and <strong className="text-white">Google AdSense</strong> alongside local business sponsorships to keep the site 100% free for the public.
            </p>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-white/10">
            <h2 className="font-serif text-xl font-bold text-white">
              Questions? Reach Out Anytime
            </h2>
            <p>
              Operated by Digital Dads LLC. Email{" "}
              <a
                href="mailto:ryanb@digital-dads-llc.com"
                className="text-amber-300 underline underline-offset-4"
              >
                ryanb@digital-dads-llc.com
              </a>{" "}
              or message{" "}
              <a
                href="https://wa.me/12468508210"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-300 underline underline-offset-4"
              >
                WhatsApp +1 (246) 850-8210
              </a>
              .
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs">
            <Link
              href="/terms"
              className="font-bold uppercase tracking-wider text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
            >
              Read Simple Terms &amp; Data Sources →
            </Link>
            <Link
              href="/"
              className="font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              Back to Live Beach Map →
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
