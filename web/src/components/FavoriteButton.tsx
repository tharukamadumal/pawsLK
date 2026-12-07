"use client";
import { Heart } from "lucide-react";
import { useEffect, useState } from "react";

const KEY = "pawslk-favourites";

function read(): string[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
}

/** Heart toggle kept in this browser only; there is no account-level favourites API yet. */
export default function FavoriteButton({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(read().includes(id)); }, [id]);

  const toggle = () => {
    const list = read().filter((x) => x !== id);
    if (!on) list.push(id);
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* private mode: heart still toggles for this view */ }
    setOn(!on);
  };

  return (
    <button type="button" onClick={toggle} aria-pressed={on} aria-label={on ? `Remove ${name} from favourites` : `Save ${name} to favourites`}
      className={`grid h-8 w-8 place-items-center rounded-full bg-surface/90 shadow-sm ring-1 ring-slate-200/70 transition hover:scale-110 active:scale-95 motion-reduce:transition-none ${className}`}>
      <Heart className={`h-4 w-4 ${on ? "fill-rose-500 text-rose-500" : "text-slate-500"}`} aria-hidden="true" />
    </button>
  );
}
