"use client";
import { Eye } from "lucide-react";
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
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-brand-500/35 bg-brand-50 px-3.5 py-2 text-sm font-semibold tracking-tight text-brand-700 transition duration-200 hover:border-brand-500/60 hover:bg-brand-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 motion-reduce:transition-none ${className}`}
      >
        <Eye className="h-4 w-4" aria-hidden="true" /> {busy ? "Loading…" : "View as Guest"}
      </button>
      {error && <span role="alert" className="sr-only">{error}</span>}
    </>
  );
}
