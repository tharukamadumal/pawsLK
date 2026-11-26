import { Holiday, ListingDetails, OpeningHours } from "./data";

/** Editable form state for the details shared by all listing types. */
export type Details = ListingDetails;

export const emptyDetails = (): Details => ({ photos: [], phones: [], address: "", lat: null, lng: null, openingHours: {}, holidays: [], appointmentRequired: false, socialLinks: {} });

/** Picks the shared detail fields from a loaded profile. */
export const detailsFrom = (p: Partial<ListingDetails>): Details => ({
  photos: p.photos ?? [], phones: p.phones ?? [], address: p.address ?? "", lat: p.lat ?? null, lng: p.lng ?? null,
  openingHours: p.openingHours ?? {}, holidays: p.holidays ?? [], appointmentRequired: !!p.appointmentRequired, socialLinks: p.socialLinks ?? {},
});

/** Request body for the API: trims empty phones and incomplete holidays. */
export const detailsBody = (d: Details) => ({
  ...d,
  phones: d.phones.map((p) => p.trim()).filter(Boolean),
  socialLinks: Object.fromEntries(Object.entries(d.socialLinks).map(([k, v]) => [k, (v ?? "").trim()]).filter(([, v]) => v)),
  holidays: d.holidays.filter((h): h is Holiday => !!h.date).map((h) => ({ date: h.date, label: h.label.trim() || "Closed" })),
});

export const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

/** True when any open day has closing time at or before opening time. */
export const hasBadHours = (h: OpeningHours) => Object.values(h).some((d) => d && d.open >= d.close);
