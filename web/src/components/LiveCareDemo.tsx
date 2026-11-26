"use client";
import { useEffect, useState } from "react";
import PetPhoto from "./PetPhoto";

const TIMELINE = [
  { time: "08:05", icon: "🍖", title: "Ate full breakfast", note: "Finished kibble + warm broth bowl", badge: "Meal logged", progress: 25 },
  { time: "09:30", icon: "🦮", title: "35-min walk in the park", note: "2.1 km morning stroll · high energy", badge: "Walk complete", progress: 50 },
  { time: "11:00", icon: "😴", title: "Nap time — 2 hours", note: "Resting in the shaded garden suite", badge: "Resting peacefully", progress: 75 },
  { time: "13:00", icon: "💛", title: "Playing with new friends", note: "Supervised group play with Milo & Coco", badge: "Social play", progress: 100 },
] as const;

const STEPS = [
  ["🔍", "Search & compare", "Verified boarding, daycare, pet homes and caregivers near you."],
  ["📝", "Request a booking", "Pick dates, choose your pet, and the provider confirms."],
  ["📸", "Get live updates", "Feeding, meds, walks and naps — with photos, as they happen."],
  ["📋", "Daily summary", "An end-of-day recap, with alerts if anything is missed."],
] as const;

/** Interactive phone mockup that auto-cycles care logs and lets users click any log to inspect live details. */
export function LiveCareDemo() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setActive((i) => (i + 1) % TIMELINE.length), 3200);
    return () => clearInterval(t);
  }, [paused]);

  const current = TIMELINE[active];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mx-auto w-80 rounded-[2.6rem] border-[6px] border-slate-900 bg-white p-5 shadow-2xl ring-1 ring-slate-900/10"
    >
      <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-slate-900/15" />
      <div className="mb-3.5 flex items-center justify-between gap-2 rounded-2xl bg-slate-50 p-2.5 ring-1 ring-slate-200/70">
        <div className="flex items-center gap-2.5">
          <PetPhoto src="dog" emoji="🐕" bg="#ffe9d6" alt="Bruno" className="h-10 w-10 rounded-full ring-2 ring-white" />
          <div>
            <p className="text-sm font-bold text-navy">Bruno</p>
            <p className="text-[11px] font-semibold text-emerald-600">● Live at Happy Tails</p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">{current.badge}</span>
      </div>

      {/* Dynamic active snapshot card */}
      <div className="mb-3.5 rounded-2xl bg-navy-gradient p-3 text-white shadow-sm">
        <div className="flex items-center justify-between text-[11px] text-white/80">
          <span>{current.icon} Active update · {current.time}</span>
          <span>Day progress {current.progress}%</span>
        </div>
        <p className="mt-1 text-xs font-medium text-white/95">{current.note}</p>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-emerald-400 transition-all duration-500 ease-out" style={{ width: `${current.progress}%` }} />
        </div>
      </div>

      <ul className="space-y-2 border-l-2 border-brand-100 pl-4">
        {TIMELINE.map((item, i) => {
          const isCurrent = i === active;
          return (
            <li
              key={item.time}
              onClick={() => setActive(i)}
              className={`relative cursor-pointer rounded-xl border p-2.5 text-xs transition-all duration-300 ${
                isCurrent
                  ? "scale-[1.02] border-brand-500/40 bg-brand-50 shadow-2xs ring-2 ring-brand-500/15"
                  : "border-brand-500/10 bg-brand-50/50 opacity-75 hover:opacity-100"
              }`}
            >
              <span className={`absolute -left-[27px] top-2.5 grid h-5 w-5 place-items-center rounded-full text-[11px] shadow-2xs ring-2 transition ${isCurrent ? "bg-brand-600 text-white ring-brand-200" : "bg-white ring-brand-100"}`}>
                {item.icon}
              </span>
              <span className="font-medium text-slate-400">{item.time}</span><br />
              <b className="text-navy">{item.title}</b>
            </li>
          );
        })}
      </ul>
      <div className="mt-3.5 rounded-xl border border-rose-200/80 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">⚠️ Evening medication is due</div>
    </div>
  );
}

/** Interactive 4-step showcase with animated progress bar and hover/click activation. */
export function HowItWorksSteps() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setActive((i) => (i + 1) % STEPS.length), 3500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="mt-10">
      <div className="mx-auto mb-8 hidden max-w-3xl overflow-hidden rounded-full bg-slate-200/80 p-0.5 lg:block">
        <div
          className="h-1.5 rounded-full bg-brand-gradient transition-all duration-500 ease-out"
          style={{ width: `${((active + 1) / STEPS.length) * 100}%` }}
        />
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(([icon, title, desc], n) => {
          const isCurrent = n === active;
          return (
            <div
              key={title}
              onMouseEnter={() => setActive(n)}
              onClick={() => setActive(n)}
              className={`group relative cursor-pointer rounded-2xl border p-6 text-center shadow-soft ring-1 ring-inset ring-white transition-all duration-300 ${
                isCurrent
                  ? "-translate-y-1.5 border-brand-500/40 bg-white shadow-pop ring-2 ring-brand-500/20"
                  : "border-slate-200/80 bg-white/90 hover:-translate-y-1"
              }`}
            >
              <div className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl text-3xl shadow-2xs ring-1 transition-transform duration-300 ${isCurrent ? "scale-110 bg-brand-100/80 ring-brand-500/20" : "bg-brand-50 ring-brand-500/10 group-hover:scale-110"}`}>
                {icon}
              </div>
              <span className={`absolute left-4 top-4 grid h-7 w-7 place-items-center rounded-full text-xs font-bold text-white shadow-2xs transition-colors ${isCurrent ? "bg-brand-600" : "bg-accent-500"}`}>
                {n + 1}
              </span>
              <h3 className="mt-4 font-extrabold text-navy">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
