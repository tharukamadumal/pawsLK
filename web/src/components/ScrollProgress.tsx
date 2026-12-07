"use client";
import { useEffect, useState } from "react";

/** Thin brand bar at the top of the page that fills as you scroll. */
export default function ScrollProgress() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPct(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5"><div className="h-full bg-brand-gradient" style={{ width: `${pct}%` }} /></div>;
}
