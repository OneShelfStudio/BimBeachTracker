import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const BEACHES_TS = path.join(ROOT, "src", "lib", "beaches.ts");
const OUT_DIR = path.join(ROOT, "public", "images", "beaches");
const MANIFEST_PATH = path.join(ROOT, "src", "lib", "beachPhotos.json");

const USER_AGENT =
  "BimBeachTracker/1.0 (https://www.bimbeachtracker.com; contact@bimbeachtracker.com)";

function loadEnvKey() {
  const envPath = path.join(ROOT, ".env.local");
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^(GOOGLE_PLACES_API_KEY|GOOGLE_MAPS_API_KEY)=(.+)$/);
      if (m && m[2]) return m[2].trim().replace(/^["']|["']$/g, "");
    }
  }
  return process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY || "";
}

function parseBeachesFromTs() {
  const src = fs.readFileSync(BEACHES_TS, "utf8");
  const blocks = src.split(/\n  \{\r?\n    slug: "/).slice(1);
  const beaches = [];
  for (const block of blocks) {
    const slugMatch = block.match(/^([^"]+)"/);
    const nameMatch = block.match(/\n    name: "([^"]+)"/);
    const coastMatch = block.match(/\n    coast: "([^"]+)"/);
    const latMatch = block.match(/\n    lat: ([\d.-]+)/);
    const lonMatch = block.match(/\n    lon: ([\d.-]+)/);
    if (slugMatch && nameMatch && coastMatch && latMatch && lonMatch) {
      beaches.push({
        slug: slugMatch[1],
        name: nameMatch[1],
        coast: coastMatch[1],
        lat: Number(latMatch[1]),
        lon: Number(lonMatch[1]),
      });
    }
  }
  return beaches;
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function scoreCandidate(title, info, beachName) {
  const mime = String(info?.mime || "").toLowerCase();
  if (!mime.includes("jpeg") && !mime.includes("png") && !mime.includes("webp")) {
    return -999;
  }
  const w = Number(info?.thumbwidth || info?.width || 0);
  const h = Number(info?.thumbheight || info?.height || 0);
  if (w < 500 || h < 300) return -999;

  const t = title.toLowerCase();
  if (
    /logo|map|flag|coat_of_arms|diagram|grave|tomb|plaque|church|hotel_lobby|menu|signpost|cricket|stadium|airport/.test(
      t
    )
  ) {
    return -50;
  }

  let score = 0;
  if (w >= h) score += 20;
  if (/beach|bay|coast|sea|ocean|sand|surf|carlisle|bathsheba|crane|mullins|dover|accra|pebbles|paynes|holetown|miami|bottom_bay|foul_bay/.test(t)) {
    score += 35;
  }
  const cleanTokens = beachName
    .replace(/\([^)]*\)/g, "")
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((tok) => tok.length >= 4 && tok !== "beach");
  for (const tok of cleanTokens) {
    if (t.includes(tok)) score += 30;
  }
  if (t.includes("barbados")) score += 10;
  return score;
}

function pickBestPage(pages, beachName) {
  if (!pages) return null;
  let best = null;
  let bestScore = -100;
  for (const page of Object.values(pages)) {
    const info = page?.imageinfo?.[0];
    if (!info) continue;
    const sc = scoreCandidate(page.title || "", info, beachName);
    if (sc > bestScore) {
      bestScore = sc;
      best = { page, info, score: sc };
    }
  }
  return best && best.score >= 10 ? best : null;
}

async function fetchGooglePlacePhoto(beach, apiKey) {
  const cleanName = beach.name.replace(/\([^)]*\)/g, "").trim();
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "places.displayName,places.photos",
    },
    body: JSON.stringify({
      textQuery: `${cleanName}, Barbados`,
      locationBias: {
        circle: {
          center: { latitude: beach.lat, longitude: beach.lon },
          radius: 1500.0,
        },
      },
      maxResultCount: 1,
    }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  const photo = json?.places?.[0]?.photos?.[0];
  if (!photo?.name) return null;
  const mediaUrl = `https://places.googleapis.com/v1/${photo.name}/media?maxWidthPx=1200&key=${encodeURIComponent(
    apiKey
  )}`;
  const attr = photo.authorAttributions?.[0]?.displayName || "Google Maps Contributor";
  return {
    imageUrl: mediaUrl,
    attribution: `Photo via Google Maps (${attr})`,
    source: "google-places",
  };
}

async function fetchWikimediaPhoto(beach) {
  const geoUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=geosearch&ggscoord=${beach.lat}|${beach.lon}&ggsradius=1800&ggsnamespace=6&ggslimit=15&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1200&format=json`;
  const geoRes = await fetch(geoUrl, { headers: { "User-Agent": USER_AGENT } });
  let chosen = null;
  if (geoRes.ok) {
    const geoJson = await geoRes.json();
    chosen = pickBestPage(geoJson?.query?.pages, beach.name);
  }

  if (!chosen) {
    const cleanName = beach.name.replace(/\([^)]*\)/g, "").trim();
    const searchUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      `${cleanName} Barbados`
    )}&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1200&format=json`;
    const searchRes = await fetch(searchUrl, { headers: { "User-Agent": USER_AGENT } });
    if (searchRes.ok) {
      const searchJson = await searchRes.json();
      chosen = pickBestPage(searchJson?.query?.pages, beach.name);
    }
  }

  if (!chosen) return null;

  const meta = chosen.info.extmetadata || {};
  const artist = stripHtml(meta.Artist?.value || "Wikimedia Commons Contributor").slice(0, 70);
  const license = stripHtml(meta.LicenseShortName?.value || "CC BY-SA");
  const downloadUrl = chosen.info.thumburl || chosen.info.url;
  return {
    imageUrl: downloadUrl,
    attribution: `Photo: ${artist} (${license}) · Wikimedia Commons`,
    source: "wikimedia-commons",
  };
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const apiKey = loadEnvKey();
  const beaches = parseBeachesFromTs();
  const manifest = {};

  console.log(
    `Fetching verified beach photos for ${beaches.length} beaches (${
      apiKey ? "Google Places + Wikimedia" : "Wikimedia Commons GeoSearch"
    })...`
  );

  for (const beach of beaches) {
    const outFile = path.join(OUT_DIR, `${beach.slug}.jpg`);
    let found = null;

    if (apiKey) {
      try {
        found = await fetchGooglePlacePhoto(beach, apiKey);
      } catch {
        found = null;
      }
    }
    if (!found) {
      try {
        found = await fetchWikimediaPhoto(beach);
      } catch {
        found = null;
      }
    }

    if (found?.imageUrl) {
      try {
        const imgRes = await fetch(found.imageUrl, {
          headers: { "User-Agent": USER_AGENT },
        });
        if (imgRes.ok) {
          const buf = Buffer.from(await imgRes.arrayBuffer());
          if (buf.length > 8000) {
            fs.writeFileSync(outFile, buf);
            manifest[beach.slug] = {
              src: `/images/beaches/${beach.slug}.jpg`,
              attribution: found.attribution,
              source: found.source,
            };
            console.log(`  [OK] ${beach.slug} (${Math.round(buf.length / 1024)} KB)`);
          }
        }
      } catch {
        // Skip failed download
      }
    } else {
      console.log(`  [MISS] ${beach.slug}`);
    }

    await new Promise((r) => setTimeout(r, 150));
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  console.log(
    `Done. Saved ${Object.keys(manifest).length}/${beaches.length} verified beach photos.`
  );
}

main();
