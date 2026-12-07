"use client";
import { PageSkeleton } from "@/components/feedback";
import { useEffect, useMemo, useState } from "react";
import { Button, Card, Field, PageTitle, inputCls } from "@/components/ui";
import { api } from "@/lib/api";
import ListingDetailsFields from "@/components/ListingDetailsFields";
import { Provider } from "@/lib/data";
import { localDay } from "@/lib/format";
import { Details, detailsBody, detailsFrom, hasBadHours } from "@/lib/listing";
import { useApi } from "@/lib/useApi";

type Day = { date: string; capacity: number; booked: number; available: number };
const POLICIES = ["Free cancellation up to 48 hours before check-in.", "Free cancellation up to 24 hours before check-in.", "50% refund within 48 hours of check-in."];
const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

export default function Listing() {
  const { data: p, reload } = useApi<Provider>("/provider/me");
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");
  const [details, setDetails] = useState<Details>();
  useEffect(() => { if (p) setDetails((d) => d ?? detailsFrom(p)); }, [p]);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (details && hasBadHours(details.openingHours)) { setError("Fix the opening hours first."); setSaved(""); return; }
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    try {
      await api("/provider/me", { method: "PUT", body: {
        name: v("name"), city: v("city"), price: Number(v("price")), capacity: Number(v("capacity")), services: csv(v("services")), species: csv(v("species")),
        about: v("about"), cancellation: v("cancellation"), ...(details ? detailsBody(details) : {}),
      } });
      setSaved("Saved ✓"); setError(""); reload();
    } catch (err) { setError((err as Error).message); setSaved(""); }
  };

  return (
    <>
      <PageTitle title="Listing & availability" sub="What owners see when they search." />
      {!p ? <PageSkeleton /> : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <form className="space-y-3" onSubmit={save}>
              <Field label="Business name"><input name="name" required defaultValue={p.name} className={inputCls} /></Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="City"><input name="city" defaultValue={p.city} className={inputCls} /></Field>
                <Field label="Pets per day"><input name="capacity" type="number" min={1} defaultValue={p.capacity} className={inputCls} /></Field>
              </div>
              <Field label="Price per night (LKR)"><input name="price" type="number" min={0} defaultValue={p.price} className={inputCls} /></Field>
              <Field label="Services (comma separated)"><input name="services" defaultValue={p.services.join(", ")} className={inputCls} /></Field>
              <Field label="Pets accepted (comma separated)"><input name="species" defaultValue={p.species.join(", ")} className={inputCls} placeholder="Dogs, Cats" /></Field>
              <Field label="About"><textarea name="about" rows={3} defaultValue={p.about} className={inputCls} /></Field>
              <Field label="Cancellation policy">
                <select name="cancellation" defaultValue={p.cancellation || POLICIES[0]} className={inputCls}>
                  {[...new Set([p.cancellation, ...POLICIES].filter(Boolean))].map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              {details && <ListingDetailsFields value={details} onChange={setDetails} name={p.name} />}
              <Button>Save listing</Button>
              {saved && <span className="ml-2 text-sm text-emerald-700">{saved}</span>}
              {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            </form>
          </Card>
          <Calendar capacity={p.capacity} />
        </div>
      )}
    </>
  );
}

/** Current month; tap a date to block/unblock it. */
function Calendar({ capacity }: { capacity: number }) {
  const today = new Date();
  const y = today.getFullYear(), m = today.getMonth();
  const days = new Date(y, m + 1, 0).getDate();
  const from = localDay(new Date(y, m, 1)), to = localDay(new Date(y, m, days));
  const { data } = useApi<Day[]>(`/provider/me/availability?from=${from}&to=${to}`);
  const [blocked, setBlocked] = useState<Set<string>>(new Set());
  const [msg, setMsg] = useState("");
  const original = useMemo(() => new Set((data ?? []).filter((d) => d.capacity === 0).map((d) => d.date)), [data]);
  useEffect(() => setBlocked(new Set(original)), [original]);

  const toggle = (d: string) => setBlocked((s) => { const n = new Set(s); if (n.has(d)) n.delete(d); else n.add(d); return n; });
  const changed = (data ?? []).map((d) => d.date).filter((d) => blocked.has(d) !== original.has(d));
  const save = async () => {
    try {
      await api("/provider/me/availability", { method: "PUT", body: { dates: changed.map((date) => ({ date, capacity: blocked.has(date) ? 0 : capacity })) } });
      setMsg("Availability saved ✓");
    } catch (e) { setMsg((e as Error).message); }
  };
  const offset = (new Date(y, m, 1).getDay() + 6) % 7; // Monday first

  return (
    <Card>
      <h3 className="mb-1 font-semibold">{today.toLocaleString("en-US", { month: "long" })} availability</h3>
      <p className="mb-3 text-xs text-gray-500">Tap a date to block / unblock it.</p>
      <div className="grid grid-cols-7 gap-1.5 text-center text-sm">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="text-xs text-gray-400">{d}</span>)}
        {Array.from({ length: offset }, (_, i) => <span key={`o${i}`} />)}
        {Array.from({ length: days }, (_, i) => i + 1).map((d) => {
          const date = localDay(new Date(y, m, d));
          return (
            <button key={d} onClick={() => toggle(date)} aria-pressed={blocked.has(date)}
              className={`rounded-lg py-2 ${blocked.has(date) ? "bg-red-100 text-red-700 line-through" : "bg-brand-50 text-brand-700 hover:bg-brand-100"}`}>{d}</button>
          );
        })}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Button onClick={save} disabled={!changed.length}>Save availability</Button>
        {msg && <span className="text-sm text-gray-600">{msg}</span>}
      </div>
    </Card>
  );
}
