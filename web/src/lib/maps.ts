export type Coords = { lat: number; lng: number };

const valid = (lat: number, lng: number) => Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

/** Google Maps link for a listing: exact pin when coordinates exist, otherwise an address search. */
export function mapsUrl({ lat, lng, address, name }: { lat?: number | null; lng?: number | null; address?: string; name?: string }) {
  const base = "https://www.google.com/maps/search/?api=1&query=";
  if (lat != null && lng != null && valid(lat, lng)) return `${base}${lat},${lng}`;
  // The name alone is too vague to search for; it only sharpens an address search.
  if (!address?.trim()) return null;
  return base + encodeURIComponent([name, address].filter(Boolean).join(" ").trim());
}

/** Reads coordinates from "6.9271, 79.8612" or from a pasted Google Maps link. */
export function parseCoords(input: string): Coords | null {
  const text = input.trim();
  const patterns = [/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/, /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/, /[?&](?:q|query|ll)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/, /^(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)$/];
  for (const re of patterns) {
    const m = text.match(re);
    if (m && valid(Number(m[1]), Number(m[2]))) return { lat: Number(m[1]), lng: Number(m[2]) };
  }
  return null;
}
