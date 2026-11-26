"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { homeFor, useAuth } from "@/lib/auth";

/** One-click read-only demo access, so visitors can look around without an account. */
export default function GuestButton({ className = "" }: { className?: string }) {
  const router = useRouter();
  const { guest } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const go = async () => {
    setBusy(true); setError("");
    try { router.push(homeFor((await guest()).role)); }
    catch (e) { setError((e as Error).message); setBusy(false); }
  };
  return (
    <>
      <button
        type="button"
        onClick={go}
        disabled={busy}
        className={`btn-sheen inline-flex items-center justify-center gap-1.5 rounded-xl border border-brand-500/35 bg-brand-50/90 px-3.5 py-2 text-sm font-semibold tracking-tight text-brand-700 shadow-2xs ring-1 ring-inset ring-white/80 backdrop-blur-sm transition-[transform,opacity,box-shadow,background-color,border-color,color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] will-change-transform hover:scale-[1.02] hover:border-brand-500/60 hover:bg-brand-100/90 hover:shadow-pop active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100 ${className}`}
      >
        <span aria-hidden="true">👀</span> {busy ? "Loading…" : "View as Guest"}
      </button>
      {error && <span role="alert" className="sr-only">{error}</span>}
    </>
  );
}
