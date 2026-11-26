"use client";
import { useState } from "react";

const u = (id: string, w = 800) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;

/** Known-good stock photos, keyed by subject */
export const photos = {
  dog: "photo-1587300003388-59208cc962cb",
  cat: "photo-1514888286974-6c03e2ca1dba",
  puppy: "photo-1601758228041-f3b2795255f1",
  walk: "photo-1583511655857-d19b40a7a54e",
  play: "photo-1548199973-03cce0bbc87b",
  home: "photo-1450778869180-41d0601e046e",
  groom: "photo-1516734212186-a967f81ad0d7",
};

/** Photo with a coloured emoji backdrop that shows through if the image can't load */
export default function PetPhoto({ src, emoji, bg, alt, className = "", style }: {
  src: keyof typeof photos; emoji: string; bg: string; alt: string; className?: string; style?: React.CSSProperties;
}) {
  const [ok, setOk] = useState(true);
  return (
    <div className={`relative grid place-items-center overflow-hidden ${className}`} style={{ background: bg, ...style }}>
      <span className="text-6xl" aria-hidden>{emoji}</span>
      {ok && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={u(photos[src])} alt={alt} loading="lazy" onError={() => setOk(false)} className="absolute inset-0 h-full w-full object-cover" />
      )}
    </div>
  );
}
