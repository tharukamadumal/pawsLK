"use client";
import { useEffect, useRef, useState } from "react";

/** Interactive 2026 carousel with auto-play, pause-on-hover, scroll-snap, and glassmorphic controls. */
export default function Carousel({
  items,
  autoPlayMs = 4500,
  label = "Carousel",
  columns = "sm:grid-cols-2 lg:grid-cols-3",
}: {
  items: React.ReactNode[];
  autoPlayMs?: number;
  label?: string;
  columns?: string;
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const count = items.length;

  const goTo = (index: number) => {
    if (!count) return;
    const nextIdx = ((index % count) + count) % count;
    setActive(nextIdx);
    const el = trackRef.current?.children[nextIdx] as HTMLElement | undefined;
    el?.scrollIntoView?.({ behavior: "smooth", block: "nearest", inline: "center" });
  };

  useEffect(() => {
    if (paused || count <= 1 || !autoPlayMs) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % count);
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [paused, count, autoPlayMs]);

  if (!count) return null;

  return (
    <div
      role="region"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative"
    >
      <div
        ref={trackRef}
        className={`grid gap-5 ${columns}`}
      >
        {items.map((item, i) => (
          <div
            key={i}
            onClick={() => setActive(i)}
            className={`transition-all duration-300 ease-out ${
              i === active
                ? "scale-[1.01] rounded-2xl ring-2 ring-brand-500/35 shadow-pop"
                : "opacity-90 hover:opacity-100"
            }`}
          >
            {item}
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            aria-label={`Previous ${label}`}
            onClick={() => goTo(active - 1)}
            className="grid h-8 w-8 place-items-center rounded-full border border-slate-200/90 bg-surface/90 text-xs font-bold text-navy shadow-2xs transition hover:border-brand-500/40 hover:bg-brand-50 hover:text-brand-700"
          >
            ←
          </button>
          <div className="flex items-center gap-1.5">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${label} slide ${i + 1}`}
                aria-current={i === active ? "true" : undefined}
                onClick={() => goTo(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === active ? "w-6 bg-brand-600" : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label={`Next ${label}`}
            onClick={() => goTo(active + 1)}
            className="grid h-8 w-8 place-items-center rounded-full border border-slate-200/90 bg-surface/90 text-xs font-bold text-navy shadow-2xs transition hover:border-brand-500/40 hover:bg-brand-50 hover:text-brand-700"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
