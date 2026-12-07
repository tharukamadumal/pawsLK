"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Pet, Provider, money } from "@/lib/data";
import { useApi } from "@/lib/useApi";
import { CircleCheck } from "lucide-react";
import { useToast } from "./Toast";
import { Button, Card, Field, Stepper, inputCls } from "./ui";

export default function BookingForm({ p }: { p: Provider }) {
  const { user, readOnly } = useAuth();
  const toast = useToast();
  const isOwner = user?.role === "owner";
  const { data: pets = [] } = useApi<Pet[]>(isOwner ? "/pets" : null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [petId, setPetId] = useState("");
  const [service, setService] = useState(p.services[0] ?? "");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const badRange = !!from && !!to && to < from;
  const nights = from && to && !badRange ? Math.max(1, Math.round((+new Date(to) - +new Date(from)) / 864e5)) : 0;

  if (!isOwner) {
    return (
      <Card className="text-center">
        <h3 className="font-semibold">Request a booking</h3>
        <p className="mt-1 text-sm text-gray-500">{readOnly ? "Guests can browse but not book." : "Sign in as a pet owner to book."}</p>
        <Button href={readOnly ? "/register?role=owner" : "/login"} className="mt-4">{readOnly ? "Create an owner account" : "Log in or register"}</Button>
      </Card>
    );
  }

  if (sent) {
    return (
      <Card className="text-center">
        <CircleCheck className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
        <h3 className="mt-2 font-semibold">Request sent!</h3>
        <p className="mt-1 text-sm text-gray-500">{p.name} will confirm shortly. You&apos;ll be notified.</p>
        <Button href="/owner/bookings" className="mt-4">View my bookings</Button>
      </Card>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      await api("/bookings", { method: "POST", body: { providerId: p.id, petId: petId || pets[0]?.id, service, from, to, notes: notes || undefined, consent } });
      setSent(true);
      toast("Booking request sent");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <form className="space-y-3" onSubmit={submit}>
        <h3 className="font-semibold">Request a booking</h3>
        <Stepper label="Booking progress" steps={[{ label: "Dates", done: !!from && !!to && !badRange }, { label: "Pet", done: pets.length > 0 }, { label: "Consent", done: consent }]} />
        <div className="grid grid-cols-2 gap-2">
          <Field label="From"><input required type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} /></Field>
          <Field label="To"><input required type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} className={inputCls} /></Field>
        </div>
        {badRange && <p role="alert" className="text-sm text-rose-600">The end date can&apos;t be before the start date.</p>}
        <Field label="Pet">
          {pets.length ? (
            <select value={petId || pets[0].id} onChange={(e) => setPetId(e.target.value)} className={inputCls}>{pets.map((x) => <option key={x.id} value={x.id}>{x.emoji} {x.name}</option>)}</select>
          ) : <p className="text-sm text-gray-500">Add a pet first in <a href="/owner/pets" className="text-brand-700 underline">My pets</a>.</p>}
        </Field>
        <Field label="Service">
          <select value={service} onChange={(e) => setService(e.target.value)} className={inputCls}>{p.services.map((s) => <option key={s}>{s}</option>)}</select>
        </Field>
        <Field label="Notes for the caregiver"><textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} placeholder="Routines, fears, special needs…" /></Field>
        <label className="flex gap-2 text-xs text-gray-600">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          I accept the Terms of Service and consent to photos/videos of my pet being shared in updates.
        </label>
        {nights > 0 && <p className="text-sm">Estimated total: <b>{money(nights * p.price)}</b> <span className="text-gray-500">({nights} nights, pay at check-in)</span></p>}
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <Button type="submit" loading={busy} disabled={!consent || !pets.length || badRange} className="w-full">{busy ? "Sending…" : "Send request"}</Button>
      </form>
    </Card>
  );
}
