import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { AIVisionGrade, InshoreChopLevel } from "./scoring";
import { canonicalizePartnerClickId } from "./sponsors";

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

export function getPersistenceBackendLabel(): "supabase" | "sanity" | "memory" {
  if (getServiceSupabase()) return "supabase";
  const sanityProject = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const sanityToken = process.env.SANITY_API_TOKEN;
  if (sanityProject && sanityToken) return "sanity";
  return "memory";
}

function getSanityWriteConfig(): { projectId: string; dataset: string; token: string } | null {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const token = process.env.SANITY_API_TOKEN;
  if (!projectId || !token) return null;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
  return { projectId, dataset, token };
}

export async function recordPartnerClick(
  partnerId: string,
  source: string,
  targetUrl: string
): Promise<void> {
  const canonicalId = canonicalizePartnerClickId(partnerId);
  const store = globalStore.__bimPartnerClicks!;
  const timestampIso = new Date().toISOString();

  store.totalClicks += 1;
  store.totalByPartner[canonicalId] = (store.totalByPartner[canonicalId] || 0) + 1;
  if (!store.byPartnerAndSource[canonicalId]) {
    store.byPartnerAndSource[canonicalId] = {};
  }
  store.byPartnerAndSource[canonicalId][source] =
    (store.byPartnerAndSource[canonicalId][source] || 0) + 1;

  store.recentClicks = [
    { partnerId: canonicalId, source, targetUrl, timestampIso },
    ...store.recentClicks,
  ].slice(0, 200);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);

  try {
    const client = getServiceSupabase();
    if (client) {
      await Promise.race([
        client.from("partner_clicks").insert({
          partner_id: canonicalId,
          source,
          target_url: targetUrl,
          created_at: timestampIso,
        }),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
      return;
    }

    const sanity = getSanityWriteConfig();
    if (sanity) {
      await fetch(
        `https://${sanity.projectId}.api.sanity.io/v2024-01-01/data/mutate/${sanity.dataset}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sanity.token}`,
          },
          body: JSON.stringify({
            mutations: [
              {
                create: {
                  _type: "partnerClick",
                  partnerId: canonicalId,
                  source,
                  targetUrl,
                  createdAt: timestampIso,
                  verifiedHuman: true,
                },
              },
            ],
          }),
          signal: controller.signal,
        }
      );
    }
  } catch {
    // Keep redirect non-blocking even if persistence write times out
  } finally {
    clearTimeout(timer);
  }
}

export function getPartnerClicksSummary(): PartnerClickSummary {
  return globalStore.__bimPartnerClicks!;
}

export async function getMergedPartnerClicksSummary(): Promise<PartnerClickSummary> {
  const mem = getPartnerClicksSummary();
  const client = getServiceSupabase();

  const buildSummary = (
    rows: { partnerId: string; source: string; targetUrl: string; timestampIso: string }[]
  ): PartnerClickSummary => {
    const totalByPartner: Record<string, number> = {};
    const byPartnerAndSource: Record<string, Record<string, number>> = {};
    const recentClicks: PartnerClickEvent[] = [];

    for (const row of rows) {
      const pid = canonicalizePartnerClickId(row.partnerId);
      if (!pid) continue;
      const src = row.source || "site";
      totalByPartner[pid] = (totalByPartner[pid] || 0) + 1;
      if (!byPartnerAndSource[pid]) byPartnerAndSource[pid] = {};
      byPartnerAndSource[pid][src] = (byPartnerAndSource[pid][src] || 0) + 1;
      if (recentClicks.length < 50) {
        recentClicks.push({
          partnerId: pid,
          source: src,
          targetUrl: row.targetUrl,
          timestampIso: row.timestampIso,
        });
      }
    }

    return {
      totalClicks: rows.length,
      totalByPartner,
      byPartnerAndSource,
      recentClicks,
    };
  };

  if (client) {
    try {
      const { data, error } = await client
        .from("partner_clicks")
        .select("partner_id, source, target_url, created_at")
        .order("created_at", { ascending: false })
        .limit(2000);

      if (!error && Array.isArray(data) && data.length >= mem.totalClicks) {
        return buildSummary(
          data.map((r) => ({
            partnerId: String(r.partner_id || ""),
            source: String(r.source || "site"),
            targetUrl: String(r.target_url || ""),
            timestampIso: String(r.created_at || new Date().toISOString()),
          }))
        );
      }
    } catch {
      // Fallback below
    }
  }

  const sanity = getSanityWriteConfig();
  if (sanity) {
    try {
      const groq = encodeURIComponent(
        `*[_type == "partnerClick" && verifiedHuman == true] | order(createdAt desc)[0...2000]{partnerId, source, targetUrl, createdAt}`
      );
      const res = await fetch(
        `https://${sanity.projectId}.api.sanity.io/v2024-01-01/data/query/${sanity.dataset}?query=${groq}`,
        {
          headers: { Authorization: `Bearer ${sanity.token}` },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const json = await res.json();
        const rows = Array.isArray(json?.result) ? json.result : [];
        if (rows.length >= mem.totalClicks) {
          return buildSummary(
            rows.map((r: any) => ({
              partnerId: String(r.partnerId || ""),
              source: String(r.source || "site"),
              targetUrl: String(r.targetUrl || ""),
              timestampIso: String(r.createdAt || new Date().toISOString()),
            }))
          );
        }
      }
    } catch {
      // Fallback to in-memory
    }
  }

  return mem;
}

export async function getMergedCheckIns(beachSlug?: string): Promise<VerifiedCheckInRecord[]> {
  const mem = getStoredCheckIns(beachSlug);
  const client = getServiceSupabase();
  if (!client) return mem;

  try {
    let query = client
      .from("crowd_checkins")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(40);
    if (beachSlug) {
      query = query.eq("beach_slug", beachSlug);
    }
    const { data, error } = await query;
    if (error || !Array.isArray(data) || data.length === 0) return mem;

    return data.map((row: any) => ({
      id: String(row.id || `db-${row.created_at}`),
      beachSlug: String(row.beach_slug || ""),
      beachName: String(row.beach_name || ""),
      reporterHandle: String(row.reporter_handle || "Beachgoer"),
      sargassumLevel: row.sargassum_level || "None (0%)",
      waterChop: row.water_chop || "Glassy",
      photoDataUrl: String(row.photo_url || ""),
      lat: Number(row.lat || 0),
      lon: Number(row.lon || 0),
      gpsDistanceMeters: Number(row.gps_distance_meters || 0),
      gpsVerified: Boolean(row.gps_verified),
      sha256Digest: String(row.sha256_digest || "db"),
      astTimestampLabel: String(row.ast_timestamp_label || "Recent"),
      createdAtIso: String(row.created_at || new Date().toISOString()),
      notes: row.notes ? String(row.notes) : undefined,
    }));
  } catch {
    return mem;
  }
}
