"use client";
import { useState } from "react";
import { SOCIAL_LABELS, SocialKey } from "@/lib/data";
import { csv, Details } from "@/lib/listing";
import { mapsUrl, parseCoords } from "@/lib/maps";
import HolidaysEditor from "./HolidaysEditor";
import HoursEditor from "./HoursEditor";
import PhotoManager from "./PhotoManager";
import { Field, inputCls } from "./ui";

/** Photos, contact numbers, address, map location, hours, holidays and appointment rule — shared by every listing type. */
export default function ListingDetailsFields({ value, onChange, name }: { value: Details; onChange: (d: Details) => void; name: string }) {
  const [phones, setPhones] = useState(value.phones.join(", "));
  const [paste, setPaste] = useState("");
  const [pasteError, setPasteError] = useState("");
  const set = (patch: Partial<Details>) => onChange({ ...value, ...patch });
  const preview = mapsUrl({ lat: value.lat, lng: value.lng, address: value.address, name });

  const applyPaste = (text: string) => {
    setPaste(text);
    if (!text.trim()) return setPasteError("");
    const c = parseCoords(text);
    if (!c) return setPasteError("Couldn't find coordinates. Paste a Google Maps link or \"6.9271, 79.8612\".");
    setPasteError("");
    set({ lat: c.lat, lng: c.lng });
  };
  const num = (s: string) => (s.trim() === "" ? null : Number(s));

  return (
    <div className="space-y-5">
      <PhotoManager photos={value.photos} onChange={(photos) => set({ photos })} />
      <Field label="Contact numbers (comma separated)">
        <input value={phones} onChange={(e) => { setPhones(e.target.value); set({ phones: csv(e.target.value) }); }} className={inputCls} placeholder="+94 11 234 5678, 077 123 4567" />
      </Field>
      <Field label="Address"><input value={value.address} onChange={(e) => set({ address: e.target.value })} className={inputCls} /></Field>
      <fieldset>
        <legend className="mb-1 text-sm font-medium text-gray-700">Map location</legend>
        <Field label="Paste a Google Maps link or coordinates"><input value={paste} onChange={(e) => applyPaste(e.target.value)} className={inputCls} placeholder="https://www.google.com/maps/@6.9271,79.8612,17z" /></Field>
        {pasteError && <p role="alert" className="mt-1 text-sm text-red-600">{pasteError}</p>}
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Field label="Latitude"><input type="number" step="any" value={value.lat ?? ""} onChange={(e) => set({ lat: num(e.target.value) })} className={inputCls} /></Field>
          <Field label="Longitude"><input type="number" step="any" value={value.lng ?? ""} onChange={(e) => set({ lng: num(e.target.value) })} className={inputCls} /></Field>
        </div>
        {preview && <a href={preview} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-brand-700 hover:underline">Check on Google Maps ↗</a>}
      </fieldset>
      <fieldset>
        <legend className="mb-1 text-sm font-medium text-gray-700">Social media &amp; website</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(SOCIAL_LABELS) as SocialKey[]).map((k) => (
            <Field key={k} label={SOCIAL_LABELS[k]}>
              <input type="url" value={value.socialLinks[k] ?? ""} onChange={(e) => set({ socialLinks: { ...value.socialLinks, [k]: e.target.value } })} className={inputCls} placeholder={`https://${k === "website" ? "yoursite.lk" : `${k}.com/yourpage`}`} />
            </Field>
          ))}
        </div>
      </fieldset>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={value.appointmentRequired} onChange={(e) => set({ appointmentRequired: e.target.checked })} className="mt-1" />
        <span><b>Appointment required</b><span className="block text-gray-500">Leave unticked if visitors can walk in.</span></span>
      </label>
      <HoursEditor value={value.openingHours} onChange={(openingHours) => set({ openingHours })} />
      <HolidaysEditor value={value.holidays} onChange={(holidays) => set({ holidays })} />
    </div>
  );
}
