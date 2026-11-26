"use client";
import { useState } from "react";
import { assetUrl } from "@/lib/api";

/** Photo viewer: one large image with thumbnails to switch between them. */
export default function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const [i, setI] = useState(0);
  if (!photos.length) {
    return <div className="grid h-48 place-items-center rounded-2xl bg-brand-50 text-sm text-gray-500">No photos yet</div>;
  }
  const current = Math.min(i, photos.length - 1);
  return (
    <div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={assetUrl(photos[current])} alt={`${name} photo ${current + 1} of ${photos.length}`} className="h-64 w-full rounded-2xl object-cover" />
      {photos.length > 1 && (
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
    </div>
  );
}
