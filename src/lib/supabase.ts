import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { AIVisionGrade, InshoreChopLevel } from "./scoring";

export interface VerifiedCheckInRecord {
  id: string;
  beachSlug: string;
  beachName: string;
  reporterHandle: string;
  sargassumLevel: "None (0%)" | "Light Trace" | "Moderate Wrack" | "Heavy Blanket";
  waterChop: InshoreChopLevel;
  photoDataUrl: string;
  lat: number;
  lon: number;
  gpsDistanceMeters: number;
  gpsVerified: boolean;
  sha256Digest: string;
  astTimestampLabel: string;
  createdAtIso: string;
  notes?: string;
}

let browserSupabase: SupabaseClient | null = null;

export function getBrowserSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey || url.includes("your-project-id")) return null;
  if (!browserSupabase) {
    browserSupabase = createClient(url, anonKey);
  }
  return browserSupabase;
}

export function getServiceSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !serviceKey || url.includes("your-project-id")) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false },
  });
}

/**
 * In-memory runtime store for recent grades, pushed snapshots, and check-ins
 * when running without external Supabase credentials or as hot edge cache.
 */
export interface PartnerClickEvent {
  partnerId: string;
  source: string;
  targetUrl: string;
  timestampIso: string;
}

export interface PartnerClickSummary {
  totalClicks: number;
  totalByPartner: Record<string, number>;
  byPartnerAndSource: Record<string, Record<string, number>>;
  recentClicks: PartnerClickEvent[];
}

const globalStore = globalThis as unknown as {
  __bimAiGrades?: Record<string, AIVisionGrade>;
  __bimSnapshots?: Record<string, { base64Jpeg: string; mimeType: string; capturedAtIso: string }>;
  __bimCheckIns?: VerifiedCheckInRecord[];
  __bimPartnerClicks?: PartnerClickSummary;
};

if (!globalStore.__bimAiGrades) {
  globalStore.__bimAiGrades = {};
}

if (!globalStore.__bimSnapshots) {
  globalStore.__bimSnapshots = {};
}

if (!globalStore.__bimCheckIns) {
  globalStore.__bimCheckIns = [];
}

if (!globalStore.__bimPartnerClicks) {
  globalStore.__bimPartnerClicks = {
    totalClicks: 0,
    totalByPartner: {},
    byPartnerAndSource: {},
    recentClicks: [],
  };
}

export function getStoredAiGrades(): Record<string, AIVisionGrade> {
  return globalStore.__bimAiGrades!;
}

export function upsertStoredAiGrade(grade: AIVisionGrade): void {
  globalStore.__bimAiGrades![grade.beachSlug] = grade;
}

export function getStoredSnapshot(beachSlug: string) {
  return globalStore.__bimSnapshots![beachSlug];
}

export function upsertStoredSnapshot(
  beachSlug: string,
  base64Jpeg: string,
  mimeType: string = "image/jpeg"
) {
  globalStore.__bimSnapshots![beachSlug] = {
    base64Jpeg,
    mimeType,
    capturedAtIso: new Date().toISOString(),
  };
}

export function getStoredCheckIns(beachSlug?: string): VerifiedCheckInRecord[] {
  const all = globalStore.__bimCheckIns!;
  if (!beachSlug) return all;
  return all.filter((c) => c.beachSlug === beachSlug);
}

export function prependStoredCheckIn(record: VerifiedCheckInRecord): void {
  globalStore.__bimCheckIns = [record, ...globalStore.__bimCheckIns!].slice(0, 60);
}

export function recordPartnerClick(
  partnerId: string,
  source: string,
  targetUrl: string
): void {
  const store = globalStore.__bimPartnerClicks!;
  const timestampIso = new Date().toISOString();

  store.totalClicks += 1;
  store.totalByPartner[partnerId] = (store.totalByPartner[partnerId] || 0) + 1;
  if (!store.byPartnerAndSource[partnerId]) {
    store.byPartnerAndSource[partnerId] = {};
  }
  store.byPartnerAndSource[partnerId][source] =
    (store.byPartnerAndSource[partnerId][source] || 0) + 1;

  store.recentClicks = [
    { partnerId, source, targetUrl, timestampIso },
    ...store.recentClicks,
  ].slice(0, 200);

  const client = getServiceSupabase();
  if (client) {
    void Promise.resolve(
      client
        .from("partner_clicks")
        .insert({
          partner_id: partnerId,
          source,
          target_url: targetUrl,
          created_at: timestampIso,
        })
    ).catch(() => {});
  }
}

export function getPartnerClicksSummary(): PartnerClickSummary {
  return globalStore.__bimPartnerClicks!;
}

export async function getMergedPartnerClicksSummary(): Promise<PartnerClickSummary> {
  const mem = getPartnerClicksSummary();
  const client = getServiceSupabase();
  if (!client) return mem;

  try {
    const { data, error } = await client
      .from("partner_clicks")
      .select("partner_id, source, target_url, created_at")
      .order("created_at", { ascending: false })
      .limit(2000);

    if (error || !Array.isArray(data) || data.length < mem.totalClicks) {
      return mem;
    }

    const totalByPartner: Record<string, number> = {};
    const byPartnerAndSource: Record<string, Record<string, number>> = {};
    const recentClicks: PartnerClickEvent[] = [];

    for (const row of data) {
      const pid = String(row.partner_id || "");
      const src = String(row.source || "site");
      const targetUrl = String(row.target_url || "");
      const timestampIso = String(row.created_at || new Date().toISOString());
      if (!pid) continue;

      totalByPartner[pid] = (totalByPartner[pid] || 0) + 1;
      if (!byPartnerAndSource[pid]) byPartnerAndSource[pid] = {};
      byPartnerAndSource[pid][src] = (byPartnerAndSource[pid][src] || 0) + 1;

      if (recentClicks.length < 50) {
        recentClicks.push({ partnerId: pid, source: src, targetUrl, timestampIso });
      }
    }

    return {
      totalClicks: data.length,
      totalByPartner,
      byPartnerAndSource,
      recentClicks,
    };
  } catch {
    return mem;
  }
}
