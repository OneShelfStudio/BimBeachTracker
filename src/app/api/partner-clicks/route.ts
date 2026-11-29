import { NextResponse } from "next/server";
import { ISLAND_PARTNERS } from "@/lib/sponsors";
import { getPartnerClicksSummary } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const summary = getPartnerClicksSummary();
  const partners = ISLAND_PARTNERS.map((p) => ({
    id: p.id,
    name: p.name,
    websiteUrl: p.websiteUrl,
    totalClicks: summary.totalByPartner[p.id] || 0,
    bySource: summary.byPartnerAndSource[p.id] || {},
  }));

  return NextResponse.json(
    {
      generatedAtIso: new Date().toISOString(),
      partners,
      summary,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
