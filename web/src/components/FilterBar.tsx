"use client";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button, Input, Select } from "./ui";

type Option = string | { value: string; label: string };
export type FilterField =
  | { kind: "search"; name: string; label: string; placeholder: string }
  | { kind: "select"; name: string; label: string; options: Option[]; anyLabel: string }
  | { kind: "chips"; name: string; label: string; options: Option[]; anyLabel: string }
  | { kind: "toggle"; name: string; label: string };

const opt = (o: Option) => (typeof o === "string" ? { value: o, label: o } : o);

/** Search form that reads and writes the URL query, with quick chips and removable active-filter pills. */
export default function FilterBar({ fields, submitLabel = "Search" }: { fields: FilterField[]; submitLabel?: string }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const get = (name: string) => sp.get(name) ?? "";

  const hrefWith = (name: string, value: string) => {
    const next = new URLSearchParams(sp.toString());
    if (value) next.set(name, value); else next.delete(name);
    const qs = next.toString();
    return qs ? `${path}?${qs}` : path;
  };

  const submit = (form: HTMLFormElement) => {
    const qs = new URLSearchParams();
    new FormData(form).forEach((v, k) => { if (typeof v === "string" && v.trim()) qs.set(k, v.trim()); });
    const s = qs.toString();
    router.push(s ? `${path}?${s}` : path);
  };

  const active = fields.flatMap((f) => {
    const v = get(f.name);
    if (!v) return [];
    if (f.kind === "toggle") return [{ name: f.name, text: f.label }];
    const text = f.kind === "search" ? `“${v}”` : opt(f.options.find((o) => opt(o).value === v) ?? v).label;
    return [{ name: f.name, text }];
  });

  const searchFields = fields.filter((f) => f.kind === "search" || f.kind === "select");
  return (
    <div className="mb-6 space-y-3">
      <form role="search" onSubmit={(e) => { e.preventDefault(); submit(e.currentTarget); }}>
        <div className="flex flex-col gap-2 rounded-2xl border border-slate-200/80 bg-surface p-2 shadow-soft sm:flex-row sm:items-center">
          {searchFields.map((f) => f.kind === "search" ? (
            <div key={f.name} className="relative min-w-0 flex-[2]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <Input name={f.name} defaultValue={get(f.name)} placeholder={f.placeholder} aria-label={f.label} className="border-transparent pl-9 shadow-none" />
            </div>
          ) : f.kind === "select" ? (
            <Select key={f.name} name={f.name} defaultValue={get(f.name)} aria-label={f.label} onChange={(e) => submit(e.currentTarget.form!)} className="min-w-0 flex-1 border-transparent bg-slate-50 font-medium shadow-none">
              <option value="">{f.anyLabel}</option>
              {f.options.map((o) => <option key={opt(o).value} value={opt(o).value}>{opt(o).label}</option>)}
            </Select>
          ) : null)}
          {fields.filter((f) => f.kind === "toggle").map((f) => (
            <label key={f.name} className="flex shrink-0 items-center gap-2 px-2 text-sm font-medium text-slate-600">
              <input type="checkbox" name={f.name} value="1" defaultChecked={get(f.name) === "1"} onChange={(e) => submit(e.currentTarget.form!)} className="accent-brand-600" /> {f.label}
            </label>
          ))}
          {fields.filter((f) => f.kind === "chips").map((f) => <input key={f.name} type="hidden" name={f.name} value={get(f.name)} />)}
          <Button type="submit" className="shrink-0">{submitLabel}</Button>
        </div>
      </form>

      {fields.filter((f) => f.kind === "chips").map((f) => f.kind === "chips" && (
        <nav key={f.name} aria-label={f.label} className="flex gap-2 overflow-x-auto pb-1">
          {[{ value: "", label: f.anyLabel }, ...f.options.map(opt)].map((o) => {
            const on = get(f.name) === o.value;
            return (
              <Link key={o.value} href={hrefWith(f.name, o.value)} aria-current={on ? "true" : undefined}
                className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${on ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 bg-surface text-slate-600 hover:border-brand-500/40 hover:text-brand-700"}`}>
                {o.label}
              </Link>
            );
          })}
        </nav>
      ))}

      {active.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
          {active.map((a) => (
            <Link key={a.name} href={hrefWith(a.name, "")} aria-label={`Remove filter ${a.text}`}
              className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-500/20 transition hover:bg-brand-100">
              {a.text}<X className="h-3 w-3" aria-hidden="true" />
            </Link>
          ))}
          <Link href={path} className="text-xs font-semibold text-slate-500 underline-offset-2 hover:text-navy hover:underline">Clear all</Link>
        </div>
      )}
    </div>
  );
}
