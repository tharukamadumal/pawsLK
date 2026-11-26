"use client";
import { useState } from "react";
import { Place, PlaceKind, placeKindLabel } from "@/lib/data";
import { csv, detailsBody, detailsFrom, emptyDetails, hasBadHours } from "@/lib/listing";
import ListingDetailsFields from "./ListingDetailsFields";
import { Button, Card, Field, inputCls } from "./ui";

/** Create/edit form for a clinic or pet shop. `onSave` receives the API body. */
export default function PlaceForm({ initial, onSave, submitLabel = "Save listing", lockKind = false }:
  { initial?: Place; onSave: (body: Record<string, unknown>) => Promise<void>; submitLabel?: string; lockKind?: boolean }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [kind, setKind] = useState<PlaceKind>(initial?.kind ?? "clinic");
  const [city, setCity] = useState(initial?.city ?? "");
  const [about, setAbout] = useState(initial?.about ?? "");
  const [offerings, setOfferings] = useState((initial?.offerings ?? []).join(", "));
  const [details, setDetails] = useState(initial ? detailsFrom(initial) : emptyDetails());
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasBadHours(details.openingHours)) return setMsg({ ok: false, text: "Fix the opening hours first." });
    setBusy(true);
    try {
      await onSave({ name: name.trim(), kind, city: city.trim(), about, offerings: csv(offerings), emoji: kind === "shop" ? "🛍️" : "🏥", ...detailsBody(details) });
      setMsg({ ok: true, text: "Saved ✓" });
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Card className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name"><input value={name} onChange={(e) => setName(e.target.value)} required className={inputCls} /></Field>
          <Field label="Type">
            <select value={kind} onChange={(e) => setKind(e.target.value as PlaceKind)} disabled={lockKind} className={inputCls}>
              {(Object.keys(placeKindLabel) as PlaceKind[]).map((k) => <option key={k} value={k}>{placeKindLabel[k]}</option>)}
            </select>
          </Field>
          <Field label="City"><input value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} /></Field>
          <Field label={kind === "clinic" ? "Services (comma separated)" : "Items sold (comma separated)"}>
            <input value={offerings} onChange={(e) => setOfferings(e.target.value)} className={inputCls} placeholder={kind === "clinic" ? "Vaccinations, Surgery, Dental care" : "Pet food, Shampoo, Belts, Gifts, Medicine"} />
          </Field>
        </div>
        <Field label="About"><textarea value={about} onChange={(e) => setAbout(e.target.value)} rows={3} className={inputCls} /></Field>
      </Card>
      <Card><ListingDetailsFields value={details} onChange={setDetails} name={name} /></Card>
      <div>
        <Button disabled={busy}>{busy ? "Saving…" : submitLabel}</Button>
        {msg && <span role={msg.ok ? "status" : "alert"} className={`ml-3 text-sm ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.text}</span>}
      </div>
    </form>
  );
}
