import { NextRequest, NextResponse } from "next/server";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org";
const HEADERS = {
  Accept: "application/json",
  "User-Agent": "CakeRovenDeliveryPicker/1.0 (cakeroven@gmail.com)",
  Referer: "https://www.cakeroven.com/",
  "Accept-Language": "en-IN,en;q=0.8",
};

const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_CACHE_ENTRIES = 250;
const geocodeCache = new Map<string, { data: unknown; expiresAt: number }>();
const inflightRequests = new Map<string, Promise<unknown>>();
let nominatimRequestQueue: Promise<void> = Promise.resolve();
let lastNominatimRequestAt = 0;

function scheduleNominatimRequest() {
  const request = nominatimRequestQueue.then(async () => {
    const waitMs = Math.max(0, 1000 - (Date.now() - lastNominatimRequestAt));
    if (waitMs > 0) await new Promise((resolve) => setTimeout(resolve, waitMs));
    lastNominatimRequestAt = Date.now();
  });
  nominatimRequestQueue = request.catch(() => {});
  return request;
}

function readCache(key: string): unknown | null {
  const entry = geocodeCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    geocodeCache.delete(key);
    return null;
  }
  return entry.data;
}

function writeCache(key: string, data: unknown) {
  if (geocodeCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = geocodeCache.keys().next().value;
    if (oldestKey !== undefined) geocodeCache.delete(oldestKey);
  }
  geocodeCache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

export async function GET(request: NextRequest) {
  const action = request.nextUrl.searchParams.get("action");
  const params = new URLSearchParams({ format: "jsonv2", addressdetails: "1", limit: "8", countrycodes: "in" });
  let endpoint = "";
  let cacheKey = "";

  if (action === "reverse") {
    const lat = request.nextUrl.searchParams.get("lat");
    const lon = request.nextUrl.searchParams.get("lon");
    if (!lat || !lon) return NextResponse.json({ error: "lat and lon are required" }, { status: 400 });
    const roundedLat = Number(lat).toFixed(4);
    const roundedLon = Number(lon).toFixed(4);
    if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(lon))) {
      return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
    }
    params.set("lat", lat);
    params.set("lon", lon);
    endpoint = `${NOMINATIM_URL}/reverse?${params.toString()}`;
    cacheKey = `reverse:${roundedLat},${roundedLon}`;
  } else if (action === "search") {
    const query = request.nextUrl.searchParams.get("q")?.trim();
    if (!query) return NextResponse.json({ error: "q is required" }, { status: 400 });
    // Search the exact text globally. Guntur is validated after selection,
    // so other cities and business names must not be forced into Guntur.
    params.set("q", query);
    if (/guntur|andhra/i.test(query)) {
      params.set("viewbox", "80.34,16.38,80.55,16.24");
    }
    endpoint = `${NOMINATIM_URL}/search?${params.toString()}`;
    cacheKey = `search:${query.toLowerCase()}`;
  } else {
    return NextResponse.json({ error: "Unsupported geocode action" }, { status: 400 });
  }

  const cached = readCache(cacheKey);
  if (cached !== null) {
    return NextResponse.json(cached, { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" } });
  }

  let pending = inflightRequests.get(cacheKey);
  if (!pending) {
    pending = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      try {
        await scheduleNominatimRequest();
        const response = await fetch(endpoint, { headers: HEADERS, signal: controller.signal, next: { revalidate: 3600 } });
        if (!response.ok) return null;
        const json = await response.json();
        writeCache(cacheKey, json);
        return json;
      } finally {
        clearTimeout(timeout);
        inflightRequests.delete(cacheKey);
      }
    })();
    inflightRequests.set(cacheKey, pending);
  }

  try {
    const data = await pending;
    if (data === null) {
      return NextResponse.json({ error: "Geocoding provider unavailable" }, { status: 502 });
    }
    return NextResponse.json(data, { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" } });
  } catch {
    return NextResponse.json({ error: "Geocoding request failed" }, { status: 502 });
  }
}
