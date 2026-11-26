"use client";
import { useEffect, useRef, useState } from "react";

/** Smoothly reveals children with a fade-up + de-blur transition when scrolled into view. */
export function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible || !ref.current) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setVisible(true);
        io.disconnect();
      }
    }, { threshold: 0.12 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`transition-all duration-700 ease-out will-change-transform ${visible ? "translate-y-0 opacity-100 blur-0" : "translate-y-6 opacity-0 blur-[2px]"} ${className}`}
    >
      {children}
    </div>
  );
}

function parseStat(raw: string) {
  const m = raw.match(/^([\d,]+(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const numStr = m[1].replace(/,/g, "");
  const dot = numStr.indexOf(".");
  return {
    target: Number(numStr),
    decimals: dot >= 0 ? numStr.length - dot - 1 : 0,
    commas: m[1].includes(","),
    suffix: m[2],
  };
}

function formatStat(val: number, decimals: number, commas: boolean, suffix: string) {
  const fixed = val.toFixed(decimals);
  const formatted = commas ? Number(fixed).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : fixed;
  return `${formatted}${suffix}`;
}

/** Counts a stat string (e.g. "1,200+", "4.8★") up from 0 with cubic ease-out when scrolled into view. */
export function AnimatedCounter({ value, duration = 1100 }: { value: string; duration?: number }) {
  const parsed = parseStat(value);
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!parsed || !ref.current || typeof IntersectionObserver === "undefined") return;
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(progress < 1 ? formatStat(parsed.target * eased, parsed.decimals, parsed.commas, parsed.suffix) : value);
        if (progress < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.2 });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value, duration]);

  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden="true">{display}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}
