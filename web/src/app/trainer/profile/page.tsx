"use client";
import { PageSkeleton } from "@/components/feedback";
import { useEffect, useState } from "react";
import ListingDetailsFields from "@/components/ListingDetailsFields";
import { Button, Card, Field, PageTitle, inputCls } from "@/components/ui";
import { api } from "@/lib/api";
import { TRAINING_MODES, TRAINING_SPECIALTIES, Trainer } from "@/lib/data";
import { Details, detailsBody, detailsFrom, hasBadHours } from "@/lib/listing";
import { useApi } from "@/lib/useApi";

const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

function Checks({ name, options, selected }: { name: string; options: string[]; selected: string[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1">
      {options.map((o) => (
        <label key={o} className="flex items-center gap-1.5 text-sm"><input type="checkbox" name={name} value={o} defaultChecked={selected.includes(o)} />{o}</label>
      ))}
    </div>
  );
}

export default function TrainerProfile() {
  const { data: t, reload } = useApi<Trainer>("/trainer/me");
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");
  const [details, setDetails] = useState<Details>();
  useEffect(() => { if (t) setDetails((d) => d ?? detailsFrom(t)); }, [t]);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (details && hasBadHours(details.openingHours)) { setError("Fix the opening hours first."); setSaved(""); return; }
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    try {
      await api("/trainer/me", { method: "PUT", body: {
        name: v("name"), kind: v("kind"), city: v("city"), about: v("about"), ...(details ? detailsBody(details) : {}),
        specialties: f.getAll("specialties").map(String), modes: f.getAll("modes").map(String), species: csv(v("species")), languages: csv(v("languages")),
        experienceYears: Number(v("experienceYears")), certifications: v("certifications"), pricePerSession: Number(v("pricePerSession")), sessionMinutes: Number(v("sessionMinutes")),
      } });
      setSaved("Saved ✓"); setError(""); reload();
    } catch (err) { setError((err as Error).message); setSaved(""); }
  };

  return (
    <>
      <PageTitle title="Training profile" sub="What pet owners see when they search for trainers." />
      {!t ? <PageSkeleton /> : (
        <Card>
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={save}>
            <Field label="Name"><input name="name" required defaultValue={t.name} className={inputCls} /></Field>
            <Field label="Type">
              <select name="kind" defaultValue={t.kind} className={inputCls}><option value="individual">Individual trainer</option><option value="company">Training company / centre</option></select>
            </Field>
            <Field label="City"><input name="city" defaultValue={t.city} className={inputCls} /></Field>
            <div className="sm:col-span-2"><Field label="About"><textarea name="about" rows={3} defaultValue={t.about} className={inputCls} /></Field></div>
            <fieldset className="sm:col-span-2"><legend className="mb-1 text-sm font-medium text-gray-700">Programmes</legend><Checks name="specialties" options={[...new Set([...TRAINING_SPECIALTIES, ...t.specialties])]} selected={t.specialties} /></fieldset>
            <fieldset className="sm:col-span-2"><legend className="mb-1 text-sm font-medium text-gray-700">Session types</legend><Checks name="modes" options={TRAINING_MODES} selected={t.modes} /></fieldset>
            <Field label="Pets trained (comma separated)"><input name="species" defaultValue={t.species.join(", ")} className={inputCls} placeholder="Dogs, Cats" /></Field>
            <Field label="Languages (comma separated)"><input name="languages" defaultValue={t.languages.join(", ")} className={inputCls} /></Field>
            <Field label="Years of experience"><input name="experienceYears" type="number" min={0} max={80} defaultValue={t.experienceYears} className={inputCls} /></Field>
            <Field label="Certifications"><input name="certifications" defaultValue={t.certifications} className={inputCls} /></Field>
            <Field label="Price per session (LKR)"><input name="pricePerSession" type="number" min={0} defaultValue={t.pricePerSession} className={inputCls} /></Field>
            <Field label="Session length (minutes)"><input name="sessionMinutes" type="number" min={15} max={480} defaultValue={t.sessionMinutes} className={inputCls} /></Field>
            {details && <div className="sm:col-span-2"><ListingDetailsFields value={details} onChange={setDetails} name={t.name} /></div>}
            <div className="sm:col-span-2">
              <Button>Save profile</Button>
              {saved && <span className="ml-2 text-sm text-emerald-700">{saved}</span>}
              {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
            </div>
          </form>
        </Card>
      )}
    </>
  );
}
