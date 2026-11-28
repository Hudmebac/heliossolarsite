// Free geocoding for UK locations: no key, no account, no cost.
// Postcodes go to postcodes.io; anything else falls back to Nominatim.
// Both are public services, so this is used on explicit submit rather than
// on every keystroke.

export type GeoHit = { lat: number; lng: number; zoom: number; label: string };

const POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/;

export async function geocode(query: string): Promise<GeoHit | null> {
  const raw = query.trim();
  if (raw.length < 3) return null;

  const compact = raw.toUpperCase().replace(/\s+/g, "");

  if (POSTCODE.test(compact)) {
    try {
      const response = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(compact)}`);
      if (response.ok) {
        const body = (await response.json()) as {
          result?: { latitude: number; longitude: number; postcode: string; admin_district?: string };
        };
        const hit = body.result;
        if (hit) {
          return {
            lat: hit.latitude,
            lng: hit.longitude,
            zoom: 18,
            label: `${hit.postcode}${hit.admin_district ? ` - ${hit.admin_district}` : ""}`,
          };
        }
      }
    } catch {
      // fall through to the place lookup
    }
  }

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", raw);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("countrycodes", "gb");
  url.searchParams.set("limit", "1");

  const response = await fetch(url.toString(), { headers: { Accept: "application/json" } });
  if (!response.ok) return null;

  const rows = (await response.json()) as { lat: string; lon: string; display_name: string }[];
  const first = Array.isArray(rows) ? rows[0] : undefined;
  if (!first) return null;

  return {
    lat: Number(first.lat),
    lng: Number(first.lon),
    zoom: 16,
    label: first.display_name.split(",").slice(0, 3).join(", "),
  };
}
