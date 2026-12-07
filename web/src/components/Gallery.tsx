"use client";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { useEffect, useState } from "react";
import { assetUrl } from "@/lib/api";
import Modal from "./Modal";

/** Photo viewer: one large image with thumbnails, and a full-size lightbox with arrow-key navigation. */
export default function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const count = photos.length;
  const current = Math.min(i, Math.max(count - 1, 0));
  const step = (d: number) => setI((current + d + count) % count);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setI((c) => (Math.min(c, count - 1) + 1) % count);
      if (e.key === "ArrowLeft") setI((c) => (Math.min(c, count - 1) - 1 + count) % count);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, count]);

  if (!count) {
    return <div className="grid h-48 place-items-center rounded-2xl bg-brand-50 text-sm text-slate-500">No photos yet</div>;
  }
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)} aria-label="View photos full size" className="group relative block w-full overflow-hidden rounded-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={assetUrl(photos[current])} alt={`${name} photo ${current + 1} of ${count}`} className="h-64 w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
        <span className="glass absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-navy"><Expand className="h-3.5 w-3.5" aria-hidden="true" />{count > 1 ? `${count} photos` : "Enlarge"}</span>
      </button>
      {count > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto">
          {photos.map((p, n) => (
            <button key={p} type="button" onClick={() => setI(n)} aria-label={`Show photo ${n + 1}`} aria-current={n === current}
              className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg ring-2 ${n === current ? "ring-brand-500" : "ring-transparent"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={assetUrl(p)} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title={`${name} photos`} size="lg">
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assetUrl(photos[current])} alt={`${name} photo ${current + 1} of ${count} (full size)`} className="max-h-[70vh] w-full rounded-xl object-contain" />
          {count > 1 && (
            <>
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="glass absolute left-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full"><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
              <button type="button" onClick={() => step(1)} aria-label="Next photo" className="glass absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full"><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
