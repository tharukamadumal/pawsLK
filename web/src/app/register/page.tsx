"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button, Card, Field, Logo, inputCls } from "@/components/ui";
import ThemeToggle from "@/components/ThemeToggle";
import { homeFor, useAuth } from "@/lib/auth";

function RegisterForm() {
  const router = useRouter();
  const { register } = useAuth();
  const [role, setRole] = useState<"owner" | "provider" | "trainer" | "business">(((r) => (r === "provider" || r === "trainer" || r === "business" ? r : "owner"))(useSearchParams().get("role")));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    if (v("password") !== v("confirm")) return setError("Passwords do not match.");
    setError(""); setBusy(true);
    try {
      const user = await register({
        role, name: v("name"), email: v("email"), password: v("password"), phone: v("phone") || undefined, acceptTos: f.get("tos") === "on",
        ...(role === "provider" ? { businessName: v("businessName") || undefined, providerType: v("providerType"), city: v("city") || undefined, verificationDocs: v("docs") || undefined } : {}),
        ...(role === "business" ? { businessName: v("businessName") || undefined, placeKind: v("placeKind") as "clinic" | "shop", city: v("city") || undefined, verificationDocs: v("docs") || undefined } : {}),
        ...(role === "trainer" ? { businessName: v("businessName") || undefined, trainerKind: v("trainerKind") as "individual" | "company", city: v("city") || undefined, verificationDocs: v("docs") || undefined } : {}),
      });
      router.push(homeFor(user.role));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative grid min-h-screen place-items-center p-4">
      <div className="fixed right-4 top-4 z-30"><ThemeToggle /></div>
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <Card className="p-6 md:p-7">
          <h1 className="text-xl font-extrabold tracking-tight text-navy">Create your account</h1>
          <div role="tablist" aria-label="Account type" className="my-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {([["owner", "🐶 Pet owner"], ["provider", "🏡 Care provider"], ["trainer", "🎓 Pet trainer"], ["business", "🏥 Clinic / Shop"]] as const).map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={role === id} onClick={() => setRole(id)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold tracking-tight transition duration-200 ease-out ${role === id ? "border-brand-500 bg-brand-50 text-brand-700 shadow-2xs ring-2 ring-brand-500/15" : "border-slate-200/90 bg-surface/80 text-slate-600 hover:border-slate-300 hover:bg-slate-50"}`}>{label}</button>
            ))}
          </div>
          <form onSubmit={submit} className="space-y-3.5">
            <Field label="Full name"><input name="name" required className={inputCls} /></Field>
            <Field label="Email"><input name="email" type="email" required autoComplete="email" className={inputCls} /></Field>
            <Field label="Phone"><input name="phone" type="tel" className={inputCls} /></Field>
            {role === "provider" && (
              <>
                <Field label="Business name"><input name="businessName" className={inputCls} placeholder="e.g. Happy Tails Retreat" /></Field>
                <div className="grid grid-cols-2 gap-2.5">
                  <Field label="Service type">
                    <select name="providerType" className={inputCls}>{["Boarding", "Daycare", "Pet home", "Caregiver"].map((t) => <option key={t}>{t}</option>)}</select>
                  </Field>
                  <Field label="City"><input name="city" className={inputCls} /></Field>
                </div>
                <Field label="Verification documents"><input name="docs" className={inputCls} placeholder="e.g. NIC + address proof" /></Field>
                <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500 ring-1 ring-slate-200/60">An admin reviews every provider before the listing goes live.</p>
              </>
            )}
            {role === "trainer" && (
              <>
                <Field label="I am registering as">
                  <select name="trainerKind" className={inputCls}><option value="individual">An individual trainer</option><option value="company">A training company / centre</option></select>
                </Field>
                <Field label="Trainer or company name"><input name="businessName" className={inputCls} placeholder="e.g. Pawfect Training Academy" /></Field>
                <Field label="City"><input name="city" className={inputCls} /></Field>
                <Field label="Certifications / documents"><input name="docs" className={inputCls} placeholder="e.g. NIC + trainer certificate" /></Field>
                <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500 ring-1 ring-slate-200/60">An admin reviews every trainer before the profile goes live. You can add programmes and prices afterwards.</p>
              </>
            )}
            {role === "business" && (
              <>
                <Field label="I am registering a">
                  <select name="placeKind" className={inputCls}><option value="clinic">Animal clinic</option><option value="shop">Pet shop</option></select>
                </Field>
                <Field label="Clinic or shop name"><input name="businessName" required className={inputCls} /></Field>
                <Field label="City"><input name="city" className={inputCls} /></Field>
                <Field label="Registration / documents"><input name="docs" className={inputCls} placeholder="e.g. business registration, SLVC number" /></Field>
                <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500 ring-1 ring-slate-200/60">An admin reviews every listing before it appears. You can add photos, hours and location afterwards.</p>
              </>
            )}
            <Field label="Password (min 8 characters)"><input name="password" type="password" required minLength={8} autoComplete="new-password" className={inputCls} /></Field>
            <Field label="Confirm password"><input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={inputCls} /></Field>
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input name="tos" type="checkbox" required className="accent-brand-600" />I accept the Terms of Service and Privacy Policy.
            </label>
            <Button className="w-full" disabled={busy}>{busy ? "Creating account…" : "Create account"}</Button>
          </form>
          {error && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          <p className="mt-5 text-center text-sm text-slate-500">Already registered? <Link href="/login" className="font-semibold text-brand-700 hover:underline">Sign in</Link></p>
        </Card>
      </div>
    </div>
  );
}

export default function Register() {
  return <Suspense><RegisterForm /></Suspense>;
}
