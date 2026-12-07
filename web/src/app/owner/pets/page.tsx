"use client";
import { useState } from "react";
import { useToast } from "@/components/Toast";
import { Badge, Button, Card, Field, PageTitle, inputCls } from "@/components/ui";
import { ApiError, api, assetUrl, upload } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { BREEDS_BY_SPECIES, Pet, speciesEmoji } from "@/lib/data";
import { useApi } from "@/lib/useApi";

export default function Pets() {
  const { readOnly } = useAuth();
  const toast = useToast();
  const { data: pets = [], reload, loading } = useApi<Pet[]>("/pets");
  const [adding, setAdding] = useState(false);
  const [preview, setPreview] = useState<string>();
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [species, setSpecies] = useState("");
  const [breedChoice, setBreedChoice] = useState("");
  const breeds = BREEDS_BY_SPECIES[species];
  // Species without a list (Rabbit/Other) type the breed directly
  const typeBreed = (!!species && !breeds) || breedChoice === "Other";

  const pickPhoto = (f?: File) => {
    setFile(f);
    if (!f) return setPreview(undefined);
    const r = new FileReader();
    r.onload = () => setPreview(r.result as string);
    r.readAsDataURL(f);
  };

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    setError(""); setBusy(true);
    try {
      const photoUrl = file ? (await upload(file)).url : undefined;
      await api("/pets", { method: "POST", body: {
        name: v("name"), species, breed: typeBreed ? v("breed") : breedChoice, age: v("age"), weight: v("weight"), allergies: v("allergies"), medication: v("medication"),
        feeding: v("feeding"), vet: v("vet"), notes: v("notes"), vaccinated: f.get("vaccinated") === "on", emoji: speciesEmoji(species), photoUrl,
      } });
      pickPhoto(undefined); setSpecies(""); setBreedChoice(""); setAdding(false);
      reload();
      toast("Pet added");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save the pet.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageTitle title="My pets" sub="Profiles are shared with providers only after a booking is confirmed."
        action={!readOnly && <Button onClick={() => setAdding(!adding)}>{adding ? "Cancel" : "+ Add pet"}</Button>} />
      {adding && (
        <Card className="mb-6">
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={save}>
            <div className="flex items-center gap-4 sm:col-span-2">
              <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-50 text-3xl ring-2 ring-brand-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {preview ? <img src={preview} alt="Pet preview" className="h-full w-full object-cover" /> : "📷"}
              </span>
              <Field label="Pet photo"><input type="file" accept="image/*" onChange={(e) => pickPhoto(e.target.files?.[0])} className="text-sm" /></Field>
            </div>
            <Field label="Name"><input name="name" required className={inputCls} /></Field>
            <Field label="Species"><select name="species" value={species} onChange={(e) => { setSpecies(e.target.value); setBreedChoice(""); }} className={inputCls}><option value="">Select species</option><option>Dog</option><option>Cat</option><option>Rabbit</option><option>Other</option></select></Field>
            <Field label="Breed">
              <select value={breedChoice} disabled={!breeds} onChange={(e) => setBreedChoice(e.target.value)} className={inputCls}>
                <option value="">Select a breed</option>
                {breeds?.map((b) => <option key={b}>{b}</option>)}
                {breeds && <option>Other</option>}
              </select>
            </Field>
            <Field label="Breed name"><input name="breed" disabled={!typeBreed} className={inputCls} /></Field>
            <Field label="Age"><input name="age" className={inputCls} /></Field>
            <Field label="Weight"><input name="weight" className={inputCls} placeholder="e.g. 12 kg" /></Field>
            <Field label="Allergies"><input name="allergies" className={inputCls} /></Field>
            <Field label="Medication"><input name="medication" className={inputCls} /></Field>
            <Field label="Feeding routine"><input name="feeding" className={inputCls} /></Field>
            <Field label="Vet details"><input name="vet" className={inputCls} /></Field>
            <Field label="Notes"><input name="notes" className={inputCls} /></Field>
            <label className="flex items-center gap-2 text-sm sm:col-span-2"><input name="vaccinated" type="checkbox" /> Vaccinations up to date</label>
            {error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{error}</p>}
            <div className="sm:col-span-2"><Button disabled={busy}>{busy ? "Saving…" : "Save pet"}</Button></div>
          </form>
        </Card>
      )}
      {!loading && !pets.length && <p className="text-sm text-gray-500">No pets yet.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {pets.map((p) => (
          <Card key={p.id}>
            <div className="mb-3 flex items-center gap-3">
              <span className="grid h-14 w-14 place-items-center overflow-hidden rounded-full bg-brand-50 text-3xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.photoUrl ? <img src={assetUrl(p.photoUrl)} alt={p.name} className="h-full w-full object-cover" /> : p.emoji}
              </span>
              <div><h3 className="text-lg font-semibold">{p.name}</h3><p className="text-sm text-gray-500">{[p.breed, p.age, p.weight].filter(Boolean).join(" · ")}</p></div>
              {p.vaccinated && <span className="ml-auto"><Badge tone="green">Vaccinated</Badge></span>}
            </div>
            <dl className="space-y-1.5 text-sm">
              {([["Allergies", p.allergies], ["Medication", p.medication], ["Feeding", p.feeding], ["Vet", p.vet], ["Notes", p.notes]] as const).map(([k, v]) => (
                <div key={k} className="flex gap-2"><dt className="w-24 shrink-0 text-gray-500">{k}</dt><dd>{v || "—"}</dd></div>
              ))}
            </dl>
          </Card>
        ))}
      </div>
    </>
  );
}
