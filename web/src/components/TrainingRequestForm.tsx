"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Pet, Trainer, money } from "@/lib/data";
import { useApi } from "@/lib/useApi";
import { useToast } from "./Toast";
import { Button, Card, Field, inputCls } from "./ui";

export default function TrainingRequestForm({ t }: { t: Trainer }) {
  const { user, readOnly } = useAuth();
  const toast = useToast();
  const isOwner = user?.role === "owner";
  const { data: pets = [] } = useApi<Pet[]>(isOwner ? "/pets" : null);
  const [petId, setPetId] = useState("");
  const [programme, setProgramme] = useState(t.specialties[0] ?? "");
  const [mode, setMode] = useState(t.modes[0] ?? "");
  const [startDate, setStartDate] = useState("");
  const [sessions, setSessions] = useState(1);
  const [notes, setNotes] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!isOwner) {
    return (
      <Card className="text-center">
        <h3 className="font-semibold">Request training</h3>
        <p className="mt-1 text-sm text-gray-500">{readOnly ? "Guests can browse but not book." : "Sign in as a pet owner to request training."}</p>
        <Button href={readOnly ? "/register?role=owner" : "/login"} className="mt-4">{readOnly ? "Create an owner account" : "Log in or register"}</Button>
      </Card>
    );
  }

  if (sent) {
    return (
      <Card className="text-center">
        <div className="text-4xl">✅</div>
        <h3 className="mt-2 font-semibold">Request sent!</h3>
        <p className="mt-1 text-sm text-gray-500">{t.name} will confirm shortly. You&apos;ll be notified.</p>
        <Button href="/owner/training" className="mt-4">View my training</Button>
      </Card>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      await api("/training-bookings", { method: "POST", body: { trainerId: t.id, petId: petId || pets[0]?.id, programme, mode, startDate, sessions, notes: notes || undefined } });
      setSent(true);
      toast("Training request sent");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <form className="space-y-3" onSubmit={submit}>
        <h3 className="font-semibold">Request training</h3>
        <Field label="Pet">
          {pets.length ? (
            <select value={petId || pets[0].id} onChange={(e) => setPetId(e.target.value)} className={inputCls}>{pets.map((x) => <option key={x.id} value={x.id}>{x.emoji} {x.name}</option>)}</select>
          ) : <p className="text-sm text-gray-500">Add a pet first in <a href="/owner/pets" className="text-brand-700 underline">My pets</a>.</p>}
        </Field>
        <Field label="Programme">
          <select value={programme} onChange={(e) => setProgramme(e.target.value)} className={inputCls}>{t.specialties.map((s) => <option key={s}>{s}</option>)}</select>
        </Field>
        <Field label="Session type">
          <select value={mode} onChange={(e) => setMode(e.target.value)} className={inputCls}>{t.modes.map((s) => <option key={s}>{s}</option>)}</select>
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Start date"><input required type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputCls} /></Field>
          <Field label="Sessions"><input required type="number" min={1} max={50} value={sessions} onChange={(e) => setSessions(Number(e.target.value))} className={inputCls} /></Field>
        </div>
        <Field label="What would you like help with?"><textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} placeholder="Pulling on the lead, barking, recall…" /></Field>
        <p className="text-sm">Estimated total: <b>{money(sessions * t.pricePerSession)}</b> <span className="text-gray-500">({sessions} × {t.sessionMinutes} min, pay the trainer directly)</span></p>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <Button type="submit" loading={busy} disabled={!pets.length || !startDate || sessions < 1} className="w-full">{busy ? "Sending…" : "Send request"}</Button>
      </form>
    </Card>
  );
}
