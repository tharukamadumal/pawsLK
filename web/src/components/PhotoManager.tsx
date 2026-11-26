"use client";
import { useState } from "react";
import { assetUrl, upload } from "@/lib/api";
import { MAX_PHOTOS } from "@/lib/data";

/** Upload and remove photos for a listing (up to 6). Changes are saved with the parent form. */
export default function PhotoManager({ photos, onChange }: { photos: string[]; onChange: (photos: string[]) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const full = photos.length >= MAX_PHOTOS;

  const add = async (files: FileList | null) => {
    // Copy first: the input is reset right after this call, which empties a live FileList.
    const all = Array.from(files ?? []);
    const room = MAX_PHOTOS - photos.length;
    const picked = all.slice(0, room);
    if (!picked.length) return;
    setBusy(true); setError("");
    try {
      const urls: string[] = [];
      for (const f of picked) urls.push((await upload(f)).url);
      onChange([...photos, ...urls]);
      if (all.length > room) setError(`Only ${MAX_PHOTOS} photos are allowed; extra files were skipped.`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-medium text-gray-700">Photos</span>
        <span className="text-gray-500">{photos.length} / {MAX_PHOTOS}</span>
      </div>
      <ul className="mb-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {photos.map((p, n) => (
          <li key={p} className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={assetUrl(p)} alt={`Photo ${n + 1}`} className="h-full w-full object-cover" />
            <button type="button" aria-label={`Remove photo ${n + 1}`} onClick={() => onChange(photos.filter((x) => x !== p))}
              className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-xs text-white">✕</button>
          </li>
        ))}
      </ul>
      <label className={`inline-flex cursor-pointer items-center rounded-xl border border-black/10 px-3 py-2 text-sm ${full || busy ? "pointer-events-none opacity-50" : "hover:bg-gray-50"}`}>
        {busy ? "Uploading…" : full ? "Photo limit reached" : "📷 Add photos"}
        <input type="file" accept="image/*" multiple disabled={full || busy} className="hidden" aria-label="Add photos" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      </label>
      {error && <p role="alert" className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
