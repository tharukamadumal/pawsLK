import Link from "next/link";
import Carousel from "@/components/Carousel";
import FeaturedProviders from "@/components/FeaturedProviders";
import FeaturedTrainers from "@/components/FeaturedTrainers";
import AppDownloads from "@/components/AppDownloads";
import SocialIcons from "@/components/SocialIcons";
import GuestButton from "@/components/GuestButton";
import { HowItWorksSteps, LiveCareDemo } from "@/components/LiveCareDemo";
import ServiceTiles from "@/components/ServiceTiles";
import ThemeToggle from "@/components/ThemeToggle";
import { AnimatedCounter, Reveal } from "@/components/motion";
import { Button, Logo } from "@/components/ui";
import { Paw, PawTrail } from "@/components/Paws";
import PetPhoto from "@/components/PetPhoto";

// Secondary care options; the five main services live in ServiceTiles.
const services = [
  ["🛋️", "Pet homes", "A cosy family home away from home", "homes"],
  ["🦮", "Caregivers", "Walks and visits at your own place", "caregivers"],
] as const;

const reviews = [
  ["Sanduni S.", "Colombo", "I saw Bruno eat, nap and play — all with photos. I finally enjoyed my holiday!", "🐕"],
  ["Rashmi F.", "Kandy", "The missed-medication alert saved the day. Such peace of mind for Milo's meds.", "🐶"],
  ["Ayesh J.", "Galle", "Booking took two minutes and Coco came home happy. Highly recommend.", "🐩"],
];

export default function Home() {
  return (
    <div className="relative overflow-x-hidden">
      <header className="frosted-surface sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9)] backdrop-blur-md before:absolute before:inset-x-0 before:top-0 before:h-[2.5px] before:bg-gradient-to-r before:from-brand-500 before:via-accent-500 before:to-brand-600">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-4 py-3 sm:px-6">
          <Logo />
          <nav aria-label="Primary" className="top-nav-dock order-3 flex w-full items-center justify-start gap-1 overflow-x-auto rounded-full p-1.5 sm:justify-center lg:order-none lg:w-auto">
            <a href="#services" className="top-nav-link"><span aria-hidden="true" className="hidden text-xs xl:inline">✨</span>Services</a>
            <a href="#how" className="top-nav-link"><span aria-hidden="true" className="hidden text-xs xl:inline">🧭</span>How it works</a>
            <a href="#tracking" className="top-nav-link"><span aria-hidden="true" className="live-dot mr-0.5 !h-2 !w-2 shrink-0" />Care tracking</a>
            <a href="#training" className="top-nav-link"><span aria-hidden="true" className="hidden text-xs xl:inline">🎓</span>Pet training</a>
            <a href="/places" className="top-nav-link bg-gradient-to-r from-brand-50/90 to-accent-100/50 text-brand-700 ring-1 ring-inset ring-brand-500/25"><span aria-hidden="true" className="hidden text-xs xl:inline">🏥</span>Clinics & shops</a>
            <a href="#reviews" className="top-nav-link"><span aria-hidden="true" className="hidden text-xs xl:inline">⭐</span>Reviews</a>
          </nav>
          <div className="flex shrink-0 items-center justify-end gap-2">
            <GuestButton className="hidden sm:inline-flex" />
            <Button href="/login" variant="secondary" className="!px-3.5 !py-2">Log in</Button>
            <Button href="/register" className="!px-3.5 !py-2">Get started</Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/70 via-transparent to-transparent">
        <PawTrail />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:grid-cols-2 md:py-20">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-white/90 px-3.5 py-1.5 text-xs font-semibold tracking-tight text-brand-700 shadow-2xs backdrop-blur">
              <Paw className="h-4 w-4 text-brand-600" /> Trusted pet care across Sri Lanka
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.12] tracking-tight text-navy md:text-5xl lg:text-[3.35rem]">
              Leave your pet in good hands — and <span className="animate-gradient-text">see every moment</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600">
              Book boarding, daycare and training, find animal clinics and pet shops — and follow feeding, walks and naps live with photos and timestamps.
            </p>
            <form action="/providers" className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-slate-200/90 bg-white/95 p-2 shadow-soft ring-1 ring-inset ring-white backdrop-blur transition duration-200 focus-within:border-brand-500/40 focus-within:shadow-pop focus-within:ring-4 focus-within:ring-brand-500/10 sm:flex-row sm:items-center">
              <input name="q" placeholder="📍 City or area, e.g. Colombo" className="flex-1 rounded-xl bg-transparent px-4 py-3 text-sm text-navy outline-none placeholder:text-slate-400" />
              <div className="hidden h-6 w-px bg-slate-200 sm:block" />
              <select name="type" className="rounded-xl bg-slate-50/80 px-3.5 py-3 text-sm font-medium text-slate-700 outline-none transition hover:bg-slate-100">
                <option value="">All services</option>
                <option>Boarding</option><option>Daycare</option><option>Pet home</option><option>Caregiver</option>
              </select>
              <button className="btn-sheen rounded-xl bg-brand-gradient px-6 py-3 text-sm font-semibold text-white shadow-md ring-1 ring-inset ring-white/20 transition-[transform,opacity,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-[1.02] hover:shadow-pop active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100">Search</button>
            </form>
            <div className="mt-4 sm:hidden"><GuestButton className="border border-slate-200 bg-white" /></div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 ring-1 ring-slate-200/70">✅ Verified providers</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 ring-1 ring-slate-200/70">📡 Live pet status</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 ring-1 ring-slate-200/70">🔔 Missed-task alerts</span>
            </div>
          </Reveal>

          {/* Photo collage with 3D floating motion, animated SVG glow lines & geometric accents */}
          <Reveal delay={120} className="relative mx-auto h-96 w-full max-w-md md:h-[460px]">
            {/* Subtle animated SVG glow lines & floating geometric accents behind hero graphic */}
            <div className="pointer-events-none absolute -inset-6 -z-10 overflow-visible" aria-hidden="true">
              <div className="animate-geo-orbit absolute -right-4 top-6 h-24 w-24 rotate-12 rounded-3xl border border-brand-500/25 bg-gradient-to-br from-brand-500/10 to-transparent backdrop-blur-[2px]" />
              <div className="animate-float-delayed absolute -left-5 bottom-12 h-20 w-20 -rotate-12 rounded-full border border-accent-500/25 bg-gradient-to-tr from-accent-500/10 to-transparent" />
              <div className="animate-hero-glow absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/12 blur-2xl" />
              <svg
                viewBox="0 0 440 440"
                fill="none"
                className="animate-hero-glow h-full w-full"
              >
                <defs>
                  <linearGradient id="heroGlowTeal" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0d9488" stopOpacity="0" />
                    <stop offset="50%" stopColor="#14b8a6" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#e88420" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="heroGlowAmber" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#e88420" stopOpacity="0" />
                    <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M28 310 C 110 190, 290 120, 412 96"
                  stroke="url(#heroGlowTeal)"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                />
                <path
                  d="M36 128 C 165 240, 275 260, 404 348"
                  stroke="url(#heroGlowAmber)"
                  strokeWidth="1.75"
                  strokeDasharray="6 8"
                  strokeLinecap="round"
                />
                <circle cx="220" cy="220" r="168" stroke="url(#heroGlowTeal)" strokeWidth="1.2" strokeDasharray="4 10" />
                <polygon points="365,58 377,80 353,80" stroke="url(#heroGlowAmber)" strokeWidth="1.5" fill="none" />
                <rect x="54" y="72" width="18" height="18" rx="4" transform="rotate(22 54 72)" stroke="url(#heroGlowTeal)" strokeWidth="1.5" />
              </svg>
            </div>
            <div className="frosted-surface absolute inset-4 rotate-3 rounded-[2.25rem] border border-white/75 bg-gradient-to-br from-brand-100/75 via-white/65 to-accent-100/75 shadow-soft backdrop-blur-md" />
            <div className="animate-float-slow absolute left-0 top-2">
              <PetPhoto src="dog" emoji="🐕" bg="#ffe9d6" alt="Happy dog" className="h-56 w-48 rounded-[2rem] shadow-xl ring-4 ring-white transition duration-300 hover:scale-105" />
            </div>
            <div className="animate-float-delayed absolute right-0 top-0">
              <PetPhoto src="cat" emoji="🐈" bg="#e6e9ff" alt="Curious cat" className="h-40 w-40 rounded-full shadow-xl ring-4 ring-white transition duration-300 hover:scale-105" />
            </div>
            <div className="animate-float-slow absolute bottom-6 left-14">
              <PetPhoto src="puppy" emoji="🐩" bg="#fde4ee" alt="Playful puppy" className="h-40 w-44 rounded-[2rem] shadow-xl ring-4 ring-white transition duration-300 hover:scale-105" />
            </div>
            <Paw className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 -rotate-12 text-accent-500 drop-shadow-sm" />
            <div className="glass animate-float-delayed absolute -left-2 bottom-0 rounded-2xl px-4 py-2.5 text-xs shadow-soft md:left-0">
              <b className="text-navy">🍖 Bruno ate breakfast</b><span className="block text-slate-500">08:05 · just now</span>
            </div>
            <div className="animate-float-slow absolute right-0 top-44 rounded-2xl bg-gradient-to-r from-accent-500 to-amber-500 px-3.5 py-2 text-xs text-white shadow-lg ring-1 ring-inset ring-white/25">
              <b>⭐ 4.9</b> <span className="text-white/90">128 reviews</span>
            </div>
          </Reveal>
        </div>
        <Reveal delay={180} className="relative mx-auto max-w-6xl px-4 pb-12">
          <h2 className="mb-5 text-center text-xl font-extrabold tracking-tight text-navy md:text-2xl">What does your pet need today?</h2>
          <ServiceTiles />
        </Reveal>
      </section>

      {/* Stats */}
      <section className="mx-auto -mt-2 max-w-6xl px-4">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[["86+", "Verified providers", "🛡️"], ["1,200+", "Happy pets", "🐾"], ["25k+", "Care updates logged", "📸"], ["4.8★", "Average rating", "⭐"]].map(([n, l, e], i) => (
            <Reveal key={l} delay={i * 80} className="frosted-surface spotlight-card group rounded-2xl border border-slate-200/80 bg-white/80 p-5 text-center shadow-soft ring-1 ring-inset ring-white/85 backdrop-blur-md transition duration-200 hover:-translate-y-1">
              <span className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-lg ring-1 ring-brand-500/10">{e}</span>
              <p className="text-3xl font-extrabold tracking-tight text-navy"><AnimatedCounter value={n} /></p>
              <p className="mt-0.5 text-xs font-medium text-slate-600">{l}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* More ways to care */}
      <section id="services" className="mx-auto max-w-6xl px-4 py-16">
        <Reveal>
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-navy">More ways to care</h2>
          <p className="mx-auto mt-2 max-w-lg text-center text-slate-500">Prefer a home setting or visits at your place? Every provider is reviewed by our team.</p>
          <div className="mx-auto mt-8 grid max-w-3xl gap-5 sm:grid-cols-2">
            {services.map(([e, t, d, img]) => (
              <Link key={t} href={`/providers?type=${t === "Pet homes" ? "Pet home" : "Caregiver"}`}
                className="frosted-surface spotlight-card group overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 shadow-soft ring-1 ring-inset ring-white/85 backdrop-blur-md transition duration-200 hover:-translate-y-1 hover:border-brand-500/30 hover:shadow-pop">
                <div className="overflow-hidden bg-brand-50/50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/services/${img}.svg`} alt={`${t} illustration`} className="h-40 w-full object-cover transition duration-300 group-hover:scale-105" />
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-extrabold tracking-tight text-brand-700">{e} {t}</h3>
                  <p className="mt-1 text-sm text-slate-600">{d}</p>
                </div>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      {/* How it works */}
      <section id="how" className="relative border-y border-slate-200/60 bg-brand-50/50 py-16">
        <PawTrail />
        <div className="relative mx-auto max-w-6xl px-4">
          <Reveal>
            <h2 className="text-center text-3xl font-extrabold tracking-tight text-navy">How it works</h2>
            <HowItWorksSteps />
          </Reveal>
        </div>
      </section>

      {/* Care tracking showcase */}
      <section id="tracking" className="py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 md:grid-cols-2">
          <Reveal>
            <LiveCareDemo />
          </Reveal>
          <Reveal delay={120}>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-3.5 py-1 text-xs font-bold tracking-wide text-white shadow-sm"><span className="live-dot" />LIVE PET STATUS</span>
            <h2 className="mt-3.5 text-3xl font-extrabold tracking-tight text-navy">Know exactly how your pet&apos;s day went</h2>
            <p className="mt-3 text-slate-600">Not just a booking directory — WatchMyPaws is built around transparent care.</p>
            <ul className="mt-6 space-y-4">
              {[["⏱️", "Timestamped logs", "Feeding, medication, walks, sleep and toilet breaks."], ["📸", "Photo updates", "See your pet smiling, straight from the caregiver."], ["🔔", "Alerts that matter", "Instant notification if a task is missed."], ["📋", "Daily summary", "A neat recap every evening."]].map(([i, t, d]) => (
                <li key={t} className="flex gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-slate-200/80 bg-white text-xl shadow-2xs">{i}</span>
                  <span><b className="text-navy">{t}</b><span className="block text-sm text-slate-500">{d}</span></span>
                </li>
              ))}
            </ul>
            <Button href="/register?role=owner" className="mt-8">Try it as an owner</Button>
          </Reveal>
        </div>
      </section>

      {/* Providers */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <Reveal>
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-3xl font-extrabold tracking-tight text-navy">Top-rated near you</h2>
            <Link href="/providers" className="text-sm font-semibold text-brand-700 hover:underline">See all →</Link>
          </div>
          <FeaturedProviders />
        </Reveal>
      </section>

      {/* Training */}
      <section id="training" className="mx-auto max-w-6xl px-4 pb-16">
        <Reveal>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-navy">Pet training 🎓</h2>
              <p className="mt-1 text-slate-600">Find training centres and individual trainers for puppies, obedience, behaviour and more.</p>
            </div>
            <div className="flex gap-4 text-sm font-semibold">
              <Link href="/trainers" className="text-brand-700 hover:underline">Find a trainer →</Link>
              <Link href="/register?role=trainer" className="text-brand-700 hover:underline">Become a trainer →</Link>
            </div>
          </div>
          <FeaturedTrainers />
        </Reveal>
      </section>

      {/* Clinics & shops */}
      <section id="places" className="mx-auto max-w-6xl px-4 pb-16">
        <Reveal>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="relative overflow-hidden rounded-3xl bg-navy-gradient p-8 text-white shadow-soft ring-1 ring-inset ring-white/15">
              <span className="inline-grid h-14 w-14 place-items-center rounded-2xl bg-white/10 text-3xl ring-1 ring-white/15">🏥</span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight">Animal clinics</h2>
              <p className="mt-1.5 text-white/85">Find vets near you — services, opening hours, contact details and a map link.</p>
              <Link href="/places?kind=clinic" className="mt-6 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-bold text-navy shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-100">Find an animal clinic</Link>
            </div>
            <div className="relative overflow-hidden rounded-3xl bg-brand-gradient p-8 text-white shadow-soft ring-1 ring-inset ring-white/20">
              <span className="inline-grid h-14 w-14 place-items-center rounded-2xl bg-white/15 text-3xl ring-1 ring-white/20">🛍️</span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight">Pet shops</h2>
              <p className="mt-1.5 text-white/90">Pet food, shampoo, belts, gifts, medicine and more — see what each shop sells.</p>
              <Link href="/places?kind=shop" className="mt-6 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-bold text-brand-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-50">Find a pet shop</Link>
            </div>
          </div>
          <p className="mt-4 text-center"><Link href="/register?role=business" className="text-sm font-semibold text-brand-700 hover:underline">List your clinic or shop →</Link></p>
        </Reveal>
      </section>

      {/* Reviews */}
      <section id="reviews" className="border-y border-slate-200/60 bg-brand-50/40 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <h2 className="mb-8 text-center text-3xl font-extrabold tracking-tight text-navy">Loved by pet parents</h2>
            <Carousel
              label="Reviews"
              autoPlayMs={4000}
              items={reviews.map(([n, c, q, e], i) => (
                <figure key={n} className="frosted-surface spotlight-card h-full rounded-2xl border border-slate-200/80 border-t-4 bg-white/80 p-6 shadow-soft ring-1 ring-inset ring-white/85 backdrop-blur-md transition duration-200 hover:-translate-y-1" style={{ borderTopColor: ["#14a38b", "#f58a34", "#6366f1"][i] }}>
                  <p className="text-accent-500">★★★★★</p>
                  <blockquote className="mt-2.5 text-sm leading-relaxed text-slate-700">“{q}”</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 text-sm">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-100 text-xl ring-1 ring-accent-500/20">{e}</span>
                    <span><b className="text-navy">{n}</b><span className="block text-xs text-slate-500">{c}</span></span>
                  </figcaption>
                </figure>
              ))}
            />
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <Reveal className="relative overflow-hidden rounded-3xl bg-navy-gradient p-10 text-center text-white shadow-soft ring-1 ring-inset ring-white/15">
          <Paw className="absolute -left-4 -top-4 h-28 w-28 -rotate-12 text-white/10" />
          <Paw className="absolute -bottom-6 right-4 h-36 w-36 rotate-12 text-white/10" />
          <div className="relative mb-6 flex justify-center -space-x-4">
            <PetPhoto src="dog" emoji="🐕" bg="#ffe9d6" alt="" className="h-16 w-16 rounded-full ring-4 ring-slate-700" />
            <PetPhoto src="cat" emoji="🐈" bg="#e6e9ff" alt="" className="h-16 w-16 rounded-full ring-4 ring-slate-700" />
            <PetPhoto src="puppy" emoji="🐩" bg="#fde4ee" alt="" className="h-16 w-16 rounded-full ring-4 ring-slate-700" />
          </div>
          <h2 className="relative text-3xl font-extrabold tracking-tight text-white">Ready for stress-free pet care?</h2>
          <p className="relative mt-2 text-slate-300">Join pet owners and providers across Sri Lanka.</p>
          <div className="relative mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/providers" className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-50">Find care</Link>
            <Link href="/register?role=provider" className="rounded-xl border border-white/60 px-5 py-3 text-sm font-semibold transition hover:-translate-y-0.5 hover:bg-white/10">Become a provider</Link>
          </div>
        </Reveal>
      </section>

      {/* Mobile apps */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <Reveal className="frosted-surface spotlight-card flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white/80 p-6 shadow-soft ring-1 ring-inset ring-white/85 backdrop-blur-md">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-navy">📱 Get the WatchMyPaws app</h2>
            <p className="mt-1 text-sm text-slate-500">Follow your pet&apos;s day from your phone — Android and iOS.</p>
          </div>
          <AppDownloads />
        </Reveal>
      </section>

      <footer className="bg-navy-gradient py-10 text-center text-sm text-slate-300">
        <div className="mx-auto mb-3 w-fit rounded-2xl bg-white px-4 shadow-sm"><Logo full /></div>
        <p className="mb-3 font-medium">Follow WatchMyPaws</p>
        <SocialIcons className="mb-4 justify-center" />
        © 2026 WatchMyPaws · UI prototype with sample data
      </footer>
    </div>
  );
}
