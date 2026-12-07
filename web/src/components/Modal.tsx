"use client";
import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

/** Accessible dialog: closes on Escape or backdrop click and restores focus on close. */
export default function Modal({ open, onClose, title, children, size = "md" }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; size?: "md" | "lg" }) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus?.(); };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div data-testid="modal-backdrop" className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        className={`animate-pop-in relative w-full ${size === "lg" ? "max-w-3xl" : "max-w-md"} rounded-2xl border border-slate-200/80 bg-surface p-6 shadow-pop outline-none`}>
        <div className="mb-3 flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-lg font-bold text-navy">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-slate-500 transition hover:bg-slate-100 hover:text-navy"><X className="h-5 w-5" aria-hidden="true" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
