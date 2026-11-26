import { ListingDetails } from "@/lib/data";
import { DAYS, fmtClock, openStatus, upcomingHolidays } from "@/lib/hours";
import { fmtDate } from "@/lib/format";
import { mapsUrl } from "@/lib/maps";
import Gallery from "./Gallery";
import SocialLinkIcons from "./SocialLinkIcons";
import { Badge, Card } from "./ui";

/** Public view of a listing's photos, hours, holidays, contact and location. */
export default function ListingInfo({ name, d, now = new Date(), showGallery = true }: { name: string; d: ListingDetails; now?: Date; showGallery?: boolean }) {
  const status = openStatus(d.openingHours, d.holidays, now);
  const map = mapsUrl({ lat: d.lat, lng: d.lng, address: d.address, name });
  const holidays = upcomingHolidays(d.holidays, now);
  const hasSocials = Object.values(d.socialLinks ?? {}).some(Boolean);
  const hasHours = Object.keys(d.openingHours).length > 0;

  return (
    <div className="space-y-4">
      {showGallery && <Gallery photos={d.photos} name={name} />}
      <Card>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <h2 className="font-semibold">Visit & contact</h2>
          {status && <Badge tone={status.open ? "green" : "red"}>{status.open ? "Open now" : status.reason === "holiday" ? `Closed today · ${status.label}` : "Closed now"}</Badge>}
          <Badge tone={d.appointmentRequired ? "amber" : "blue"}>{d.appointmentRequired ? "Appointment required" : "Walk-ins welcome"}</Badge>
        </div>
        <dl className="space-y-1.5 text-sm">
          {d.address && <div className="flex gap-2"><dt className="w-20 shrink-0 text-gray-500">Address</dt><dd>{d.address}</dd></div>}
          {d.phones.length > 0 && (
            <div className="flex gap-2"><dt className="w-20 shrink-0 text-gray-500">Phone</dt>
              <dd className="space-x-3">{d.phones.map((p) => <a key={p} href={`tel:${p.replace(/[^\d+]/g, "")}`} className="text-brand-700 hover:underline">{p}</a>)}</dd>
            </div>
          )}
        </dl>
        {map && <a href={map} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 rounded-xl border border-black/10 px-3 py-2 text-sm font-medium text-brand-700 hover:bg-gray-50">📍 Open in Google Maps ↗</a>}
        <SocialLinkIcons links={d.socialLinks} name={name} className="mt-3" />
        {!d.address && !d.phones.length && !map && !hasSocials && <p className="text-sm text-gray-500">No contact details added yet.</p>}
      </Card>
      {hasHours && (
        <Card>
          <h2 className="mb-2 font-semibold">Opening hours</h2>
          <ul className="space-y-1 text-sm">
            {DAYS.map(({ key, label }) => {
              const h = d.openingHours[key];
              return <li key={key} className="flex justify-between"><span className="text-gray-600">{label}</span><span>{h ? `${fmtClock(h.open)} – ${fmtClock(h.close)}` : "Closed"}</span></li>;
            })}
          </ul>
          {holidays.length > 0 && (
            <div className="mt-3 border-t border-black/5 pt-3 text-sm">
              <p className="mb-1 font-medium">Upcoming holidays (closed)</p>
              <ul className="space-y-0.5 text-gray-600">{holidays.map((h) => <li key={h.date}>{fmtDate(h.date)} · {h.label}</li>)}</ul>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
