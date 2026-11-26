"use client";
import { useState } from "react";
import { SITE } from "@/lib/site";

const stores = [
  { key: "androidApp", icon: "🤖", top: "Get it on", name: "Google Play", os: "Android" },
  { key: "iosApp", icon: "🍎", top: "Download on the", name: "App Store", os: "iOS" },
] as const;

/** Android / iOS download buttons. Until a store URL is configured they say the app is coming soon. */
export default function AppDownloads({ className = "" }: { className?: string }) {
  const [soon, setSoon] = useState("");
  return (
    <div className={className}>
      <div className="flex flex-wrap gap-2">
        {stores.map((s) => {
          const body = <><span className="text-2xl" aria-hidden>{s.icon}</span><span className="text-left leading-tight"><span className="block text-[10px] uppercase tracking-wide text-slate-300">{s.top}</span><span className="text-sm font-semibold">{s.name}</span></span></>;
          const cls = "inline-flex items-center gap-2 rounded-xl bg-navy-gradient px-4 py-2 text-white shadow-soft transition hover:brightness-125";
          return SITE[s.key]
            ? <a key={s.key} href={SITE[s.key]} target="_blank" rel="noopener noreferrer" aria-label={`Download the ${s.os} app`} className={cls}>{body}</a>
            : <button key={s.key} type="button" aria-label={`Download the ${s.os} app`} onClick={() => setSoon(`The ${s.os} app is coming soon.`)} className={cls}>{body}</button>;
        })}
      </div>
      {soon && <p role="status" className="mt-2 text-sm text-slate-500">📱 {soon}</p>}
    </div>
  );
}
