// Building footprint lookup from OpenStreetMap via Overpass.
//
// Free, keyless and CORS-enabled, so it works from a static export. It is only
// called on an explicit button press: Overpass is a shared public service with
// fair-use expectations, so no polling and no per-keystroke lookups.
//
// What it returns is a mapped outline, not a survey. Plenty of UK buildings are
// drawn as a single box, some are missing, and roof:shape is often absent. The
// UI says so rather than implying the shape is measured.

import { polygonArea, type LatLng, type RoofTypeId } from "./roof-design";

export type Footprint = {
  id: string;
  ring: LatLng[];
  areaM2: number;
  levels: number | null;
  roofShape: string | null;
  distanceM: number;
};

type OverpassElement = {
  type: string;
  id: number;
  geometry?: { lat: number; lon: number }[];
  tags?: Record<string, string>;
};

// Overpass is a shared public service: the main endpoint regularly answers 502
// when its queue is full, and a healthy mirror can still take most of ten
// seconds. Requests are therefore raced rather than walked in sequence - the
// first usable answer wins, and a slow or dead server costs nothing.
const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  // Third-party mirror, checked to answer with Access-Control-Allow-Origin: *.
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];

const REQUEST_TIMEOUT_MS = 20000;

const CACHE = new Map<string, Footprint[]>();

async function requestOverpass(query: string): Promise<{ elements?: OverpassElement[] }> {
  const attempts = OVERPASS_ENDPOINTS.map(async (endpoint) => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`overpass ${response.status} at ${endpoint}`);
      return (await response.json()) as { elements?: OverpassElement[] };
    } finally {
      window.clearTimeout(timeout);
    }
  });

  try {
    return await Promise.any(attempts);
  } catch {
    throw new Error("overpass unavailable");
  }
}

function metresBetween(a: LatLng, b: LatLng): number {
  const latMetres = (a.lat - b.lat) * 110574;
  const lngMetres = (a.lng - b.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(latMetres, lngMetres);
}

function centreOf(ring: LatLng[]): LatLng {
  return {
    lat: ring.reduce((sum, point) => sum + point.lat, 0) / ring.length,
    lng: ring.reduce((sum, point) => sum + point.lng, 0) / ring.length,
  };
}

export async function findFootprints(center: LatLng, radius = 90): Promise<Footprint[]> {
  const key = `${center.lat.toFixed(3)},${center.lng.toFixed(3)},${Math.round(radius)}`;
  const cached = CACHE.get(key);
  if (cached) return cached;

  const query =
    `[out:json][timeout:20];` +
    `way["building"](around:${Math.round(radius)},${center.lat.toFixed(6)},${center.lng.toFixed(6)});` +
    `out geom;`;

  const body = await requestOverpass(query);
  const limited = toFootprints(body.elements ?? [], center).slice(0, 24);
  CACHE.set(key, limited);
  return limited;
}

// Detection for whatever the user has zoomed into, rather than a fixed radius.
export type Bounds = { south: number; west: number; north: number; east: number };

export async function findFootprintsInBounds(bounds: Bounds, limit = 24): Promise<Footprint[]> {
  const key = `bbox:${bounds.south.toFixed(4)},${bounds.west.toFixed(4)},${bounds.north.toFixed(
    4,
  )},${bounds.east.toFixed(4)}`;
  const cached = CACHE.get(key);
  if (cached) return cached;

  const centre = {
    lat: (bounds.south + bounds.north) / 2,
    lng: (bounds.west + bounds.east) / 2,
  };

  const query =
    `[out:json][timeout:20];` +
    `way["building"](${bounds.south.toFixed(6)},${bounds.west.toFixed(6)},` +
    `${bounds.north.toFixed(6)},${bounds.east.toFixed(6)});out geom;`;

  const body = await requestOverpass(query);
  const limited = toFootprints(body.elements ?? [], centre).slice(0, limit);
  CACHE.set(key, limited);
  return limited;
}

function toFootprints(elements: OverpassElement[], centre: LatLng): Footprint[] {
  return elements
    .filter((element) => element.type === "way" && (element.geometry?.length ?? 0) >= 4)
    .map((element) => {
      const ring = (element.geometry ?? []).map((point) => ({ lat: point.lat, lng: point.lon }));
      const first = ring[0];
      const last = ring[ring.length - 1];
      if (
        ring.length > 1 &&
        Math.abs(first.lat - last.lat) < 1e-9 &&
        Math.abs(first.lng - last.lng) < 1e-9
      ) {
        ring.pop();
      }
      const levelsRaw = element.tags?.["building:levels"];
      const levels = levelsRaw && Number.isFinite(Number(levelsRaw)) ? Number(levelsRaw) : null;
      return {
        id: `way/${element.id}`,
        ring,
        areaM2: polygonArea(ring),
        levels,
        roofShape: element.tags?.["roof:shape"] ?? null,
        distanceM: metresBetween(centreOf(ring), centre),
      };
    })
    .filter(
      (footprint) => footprint.ring.length >= 3 && footprint.areaM2 >= 8 && footprint.areaM2 <= 3000,
    )
    .sort((a, b) => a.distanceM - b.distanceM);
}

// Only guess when the tag actually names a shape. A default guess would look
// authoritative and be wrong about half the time.
export function inferRoofType(shape: string | null): RoofTypeId | null {
  switch ((shape ?? "").toLowerCase()) {
    case "gabled":
    case "gable":
      return "gable";
    case "hipped":
    case "hip":
    case "pyramidal":
    case "half-hipped":
    case "cone":
      return "hip";
    case "flat":
      return "flat";
    case "skillion":
    case "lean_to":
      return "skillion";
    case "gambrel":
      return "gambrel";
    case "mansard":
      return "mansard";
    case "butterfly":
      return "butterfly";
    default:
      return null;
  }
}
