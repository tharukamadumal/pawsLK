import { mapsUrl, parseCoords } from "./maps";

describe("mapsUrl", () => {
  it("pins the exact coordinates when available", () => {
    expect(mapsUrl({ lat: 6.9271, lng: 79.8612, address: "ignored" })).toBe("https://www.google.com/maps/search/?api=1&query=6.9271,79.8612");
  });
  it("accepts zero coordinates", () => expect(mapsUrl({ lat: 0, lng: 0 })).toContain("query=0,0"));
  it("falls back to an address search with name", () => {
    expect(mapsUrl({ name: "City Vet", address: "12 Main St, Colombo" })).toBe("https://www.google.com/maps/search/?api=1&query=City%20Vet%2012%20Main%20St%2C%20Colombo");
  });
  it("ignores out-of-range coordinates", () => expect(mapsUrl({ lat: 95, lng: 10, address: "X" })).toContain("query=X"));
  it("returns null with nothing to show", () => expect(mapsUrl({})).toBeNull());
  it("does not link a name-only search", () => expect(mapsUrl({ name: "City Vet" })).toBeNull());
  it("searches by address alone when there is no name", () => expect(mapsUrl({ address: "12 Main St" })).toBe("https://www.google.com/maps/search/?api=1&query=12%20Main%20St"));
});

describe("parseCoords", () => {
  it("reads plain 'lat, lng' text", () => {
    expect(parseCoords("6.9271, 79.8612")).toEqual({ lat: 6.9271, lng: 79.8612 });
    expect(parseCoords(" -33.86 151.21 ")).toEqual({ lat: -33.86, lng: 151.21 });
  });
  it("reads a Google Maps @lat,lng link", () => {
    expect(parseCoords("https://www.google.com/maps/place/City+Vet/@6.9022,79.8647,17z/data=!3m1")).toEqual({ lat: 6.9022, lng: 79.8647 });
  });
  it("reads !3d!4d place data", () => {
    expect(parseCoords("https://www.google.com/maps/place/X/data=!3d7.2906!4d80.6337")).toEqual({ lat: 7.2906, lng: 80.6337 });
  });
  it("reads ?q= links", () => expect(parseCoords("https://maps.google.com/?q=6.05,80.22")).toEqual({ lat: 6.05, lng: 80.22 }));
  it("rejects invalid or out-of-range input", () => {
    for (const bad of ["", "hello", "6.9", "95, 10", "10, 190"]) expect(parseCoords(bad)).toBeNull();
  });
});
