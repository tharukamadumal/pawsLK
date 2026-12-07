"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Field, Logo, inputCls } from "@/components/ui";
import ThemeToggle from "@/components/ThemeToggle";
import { Role, homeFor, useAuth } from "@/lib/auth";

const modes = [
  { id: "owner", icon: "🐶", label: "Pet owner", hint: "Find care, manage pets, follow live updates" },
  { id: "provider", icon: "🏡", label: "Care provider", hint: "Manage listings, bookings and daily care logs" },
  { id: "trainer", icon: "🎓", label: "Pet trainer", hint: "Manage your training profile and session requests" },
  { id: "business", icon: "🏥", label: "Clinic / Shop", hint: "Manage your clinic or pet shop listing" },
  { id: "guest", icon: "👀", label: "Guest", hint: "Look around with demo data — read-only, no account needed" },
  { id: "admin", icon: "🛡️", label: "Admin", hint: "Approve providers, review incidents" },
] as const;
type Mode = (typeof modes)[number]["id"];

export default function Login() {
  const router = useRouter();
  const { login, guest } = useAuth();
  const [mode, setMode] = useState<Mode>("owner");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const current = modes.find((m) => m.id === mode)!;

  const run = async (fn: () => Promise<{ role: Role }>) => {
    setError(""); setBusy(true);
    try { router.push(homeFor((await fn()).role)); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    run(() => login(String(f.get("email")), String(f.get("password")), mode as Role));
  };

  return (
    <div className="relative grid min-h-screen place-items-center p-4">
      <div className="fixed right-4 top-4 z-30"><ThemeToggle /></div>
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <Card className="p-6 md:p-7">
          <h1 className="text-xl font-extrabold tracking-tight text-navy">Welcome to PawsLK</h1>
          <div role="tablist" aria-label="Login mode" className="my-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {modes.map((m) => (
              <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => { setMode(m.id); setError(""); }}
                className={`rounded-xl border px-3 py-2.5 text-xs font-semibold tracking-tight transition duration-200 ease-out ${mode === m.id ? "border-brand-500 bg-brand-50 text-brand-700 shadow-2xs ring-2 ring-brand-500/15" : "border-slate-200/90 bg-surface/80 text-slate-600 hover:border-slate-300 hover:bg-slate-50"}`}>
                <span className="mr-1.5 text-sm">{m.icon}</span>{m.label}
              </button>
            ))}
          </div>
          <p className="mb-4 rounded-xl bg-slate-50/90 px-3 py-2 text-xs font-medium text-slate-500 ring-1 ring-slate-200/60">{current.hint}</p>

          {mode === "guest" ? (
            <Button className="w-full" disabled={busy} onClick={() => run(guest)}>{busy ? "Loading…" : "Continue as guest"}</Button>
          ) : (
            <form onSubmit={submit} className="space-y-3.5">
              <Field label="Email"><input name="email" type="email" required autoComplete="email" className={inputCls} /></Field>
              <Field label="Password"><input name="password" type="password" required autoComplete="current-password" className={inputCls} /></Field>
              <Button className="w-full" disabled={busy}>{busy ? "Signing in…" : `Sign in as ${current.label.toLowerCase()}`}</Button>
            </form>
          )}

          {error && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

          {(mode === "owner" || mode === "provider" || mode === "trainer" || mode === "business") && (
            <p className="mt-5 text-center text-sm text-slate-500">
              New here? <Link href={`/register?role=${mode}`} className="font-semibold text-brand-700 hover:underline">Create a {current.label.toLowerCase()} account</Link>
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
