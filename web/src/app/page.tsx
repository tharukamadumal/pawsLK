import { ArrowRight, BadgeCheck, Bell, Camera, ClipboardList, Clock, Footprints, House, MapPin, ShieldCheck, ShoppingBag, Smartphone, Star, Stethoscope, Radio, PawPrint, Search } from "lucide-react";
import Image from "next/image";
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
import { Button, Input, Logo, Select } from "@/components/ui";
import { Paw } from "@/components/Paws";
import PetPhoto from "@/components/PetPhoto";

// Secondary care options; the five main services live in ServiceTiles.
const services = [
  [House, "Pet homes", "A cosy family home away from home", "homes"],
  [Footprints, "Caregivers", "Walks and visits at your own place", "caregivers"],
] as const;

const stats = [[ShieldCheck, "86+", "Verified providers"], [PawPrint, "1,200+", "Happy pets"], [Camera, "25k+", "Care updates logged"], [Star, "4.8★", "Average rating"]] as const;
const trust = [[BadgeCheck, "Verified providers"], [Radio, "Live pet status"], [Bell, "Missed-task alerts"]] as const;
const tracking = [[Clock, "Timestamped logs", "Feeding, medication, walks, sleep and toilet breaks."], [Camera, "Photo updates", "See your pet smiling, straight from the caregiver."], [Bell, "Alerts that matter", "Instant notification if a task is missed."], [ClipboardList, "Daily summary", "A neat recap every evening."]] as const;

const reviews = [
  ["Sanduni S.", "Colombo", "I saw Bruno eat, nap and play — all with photos. I finally enjoyed my holiday!", "🐕"],
  ["Rashmi F.", "Kandy", "The missed-medication alert saved the day. Such peace of mind for Milo's meds.", "🐶"],
  ["Ayesh J.", "Galle", "Booking took two minutes and Coco came home happy. Highly recommend.", "🐩"],
];

const sectionTitle = "text-3xl font-bold tracking-tight text-navy";

export default function Home() {
  return (
    <div className="relative overflow-x-hidden">
      <header className="glass sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-4 py-3 sm:px-6">
          <Logo />
          <nav aria-label="Primary" className="top-nav-dock order-3 flex w-full items-center justify-start gap-1 overflow-x-auto rounded-full p-1 sm:justify-center lg:order-none lg:w-auto">
            <a href="#services" className="top-nav-link">Services</a>
            <a href="#how" className="top-nav-link">How it works</a>
            <a href="#tracking" className="top-nav-link"><span aria-hidden="true" className="live-dot !h-2 !w-2 shrink-0" />Care tracking</a>
            <a href="#training" className="top-nav-link">Pet training</a>
            <a href="/places" className="top-nav-link">Clinics &amp; shops</a>
            <a href="#reviews" className="top-nav-link">Reviews</a>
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
      <section className="relative overflow-hidden">
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:grid-cols-2 md:py-20">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-surface px-3.5 py-1.5 text-xs font-semibold tracking-tight text-brand-700">
              <Paw className="h-4 w-4 text-brand-600" /> Trusted pet care across Sri Lanka
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.12] tracking-tight text-navy md:text-5xl lg:text-[3.35rem]">
              Leave your pet in good hands — and <span className="text-gradient">see every moment</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600">
              Book boarding, daycare and training, find animal clinics and pet shops — and follow feeding, walks and naps live with photos and timestamps.
            </p>
            <form action="/providers" role="search" className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-slate-200/80 bg-surface p-2 shadow-soft transition focus-within:border-brand-500/40 focus-within:ring-4 focus-within:ring-brand-500/10 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <Input name="q" placeholder="City or area, e.g. Colombo" aria-label="City or area" className="border-transparent pl-9 shadow-none focus:ring-0" />
              </div>
              <Select name="type" aria-label="Service" className="border-transparent bg-slate-50 font-medium shadow-none sm:w-40">
                <option value="">All services</option>
                <option>Boarding</option><option>Daycare</option><option>Pet home</option><option>Caregiver</option>
              </Select>
              <Button type="submit"><Search className="h-4 w-4" aria-hidden="true" />Search</Button>
            </form>
            <div className="mt-4 sm:hidden"><GuestButton /></div>
            <ul className="mt-6 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
              {trust.map(([Icon, t]) => (
                <li key={t} className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 ring-1 ring-slate-200/80"><Icon className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />{t}</li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={120} className="relative mx-auto h-[22rem] w-full max-w-md sm:h-96 md:h-[460px]">
            <div className="absolute inset-4 rotate-3 rounded-[2.25rem] bg-gradient-to-br from-brand-100 via-surface to-accent-100" aria-hidden="true" />
            <div className="absolute left-0 top-2 animate-float-slow">
              <PetPhoto src="dog" emoji="🐕" bg="#ffe9d6" alt="Happy dog" className="h-44 w-36 rounded-[2rem] sm:h-56 sm:w-48 shadow-xl ring-4 ring-surface" />
            </div>
            <div className="absolute right-0 top-0">
              <PetPhoto src="cat" emoji="🐈" bg="#e6e9ff" alt="Curious cat" className="h-32 w-32 rounded-full sm:h-40 sm:w-40 shadow-xl ring-4 ring-surface" />
            </div>
            <div className="absolute bottom-10 left-10 sm:bottom-6 sm:left-14">
              <PetPhoto src="puppy" emoji="🐩" bg="#fde4ee" alt="Playful puppy" className="h-32 w-36 rounded-[2rem] sm:h-40 sm:w-44 shadow-xl ring-4 ring-surface" />
            </div>
            <div className="glass absolute -left-2 bottom-0 rounded-2xl px-4 py-2.5 text-xs shadow-soft md:left-0">
              <b className="text-navy">🍖 Bruno ate breakfast</b><span className="block text-slate-500">08:05 · just now</span>
            </div>
            <div className="absolute right-0 top-36 inline-flex sm:top-44 items-center gap-1.5 rounded-2xl bg-accent-500 px-3.5 py-2 text-xs text-white shadow-lg">
              <Star className="h-3.5 w-3.5 fill-white" aria-hidden="true" /><b>4.9</b> <span className="text-white/90">128 reviews</span>
            </div>
          </Reveal>
        </div>
        <Reveal delay={180} className="relative mx-auto max-w-6xl px-4 pb-12">
          <h2 className="mb-5 text-center text-xl font-bold tracking-tight text-navy md:text-2xl">What does your pet need today?</h2>
          <ServiceTiles />
        </Reveal>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map(([Icon, n, l], i) => (
            <Reveal key={l} delay={i * 80} className="rounded-2xl border border-slate-200/80 bg-surface p-5 text-center shadow-soft">
              <span className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <p className="text-3xl font-extrabold tracking-tight text-navy"><AnimatedCounter value={n} /></p>
              <p className="mt-0.5 text-xs font-medium text-slate-600">{l}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* More ways to care */}
      <section id="services" className="mx-auto max-w-6xl px-4 py-16">
        <Reveal>
          <h2 className={`text-center ${sectionTitle}`}>More ways to care</h2>
          <p className="mx-auto mt-2 max-w-lg text-center text-slate-500">Prefer a home setting or visits at your place? Every provider is reviewed by our team.</p>
          <div className="mx-auto mt-8 grid max-w-3xl gap-5 sm:grid-cols-2">
            {services.map(([Icon, t, d, img]) => (
              <Link key={t} href={`/providers?type=${t === "Pet homes" ? "Pet home" : "Caregiver"}`}
                className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-surface shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-brand-500/40 hover:shadow-pop motion-reduce:transition-none">
                <div className="overflow-hidden bg-brand-50">
                  <Image src={`/services/${img}.svg`} alt={`${t} illustration`} width={400} height={240} unoptimized className="h-40 w-full object-cover transition duration-300 group-hover:scale-105" />
                </div>
                <div className="p-5">
                  <h3 className="flex items-center gap-2 text-lg font-bold tracking-tight text-brand-700"><Icon className="h-5 w-5" aria-hidden="true" />{t}</h3>
                  <p className="mt-1 text-sm text-slate-600">{d}</p>
                </div>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      {/* How it works */}
      <section id="how" className="border-y border-slate-200/60 bg-brand-50/50 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <h2 className={`text-center ${sectionTitle}`}>How it works</h2>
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
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-3.5 py-1 text-xs font-bold tracking-wide text-white"><span className="live-dot" />LIVE PET STATUS</span>
            <h2 className={`mt-3.5 ${sectionTitle}`}>Know exactly how your pet&apos;s day went</h2>
            <p className="mt-3 text-slate-600">Not just a booking directory — WatchMyPaws is built around transparent care.</p>
            <ul className="mt-6 space-y-4">
              {tracking.map(([Icon, t, d]) => (
                <li key={t} className="flex gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" aria-hidden="true" /></span>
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
            <h2 className={sectionTitle}>Top-rated near you</h2>
            <Link href="/providers" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">See all <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <FeaturedProviders />
        </Reveal>
      </section>

      {/* Training */}
      <section id="training" className="mx-auto max-w-6xl px-4 pb-16">
        <Reveal>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className={sectionTitle}>Pet training</h2>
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
            <div className="rounded-3xl bg-navy-gradient p-8 text-white shadow-soft">
              <span className="inline-grid h-12 w-12 place-items-center rounded-2xl bg-white/10"><Stethoscope className="h-6 w-6" aria-hidden="true" /></span>
              <h2 className="mt-4 text-2xl font-bold tracking-tight">Animal clinics</h2>
              <p className="mt-1.5 text-white/85">Find vets near you — services, opening hours, contact details and a map link.</p>
              <Link href="/places?kind=clinic" className="mt-6 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-slate-100">Find an animal clinic</Link>
            </div>
            <div className="rounded-3xl bg-brand-gradient p-8 text-white shadow-soft">
              <span className="inline-grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><ShoppingBag className="h-6 w-6" aria-hidden="true" /></span>
              <h2 className="mt-4 text-2xl font-bold tracking-tight">Pet shops</h2>
              <p className="mt-1.5 text-white/90">Pet food, shampoo, belts, gifts, medicine and more — see what each shop sells.</p>
              <Link href="/places?kind=shop" className="mt-6 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-bold text-brand-700 transition hover:bg-brand-50">Find a pet shop</Link>
            </div>
          </div>
          <p className="mt-4 text-center"><Link href="/register?role=business" className="text-sm font-semibold text-brand-700 hover:underline">List your clinic or shop →</Link></p>
        </Reveal>
      </section>

      {/* Reviews */}
      <section id="reviews" className="border-y border-slate-200/60 bg-brand-50/40 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <h2 className={`mb-8 text-center ${sectionTitle}`}>Loved by pet parents</h2>
            <Carousel
              label="Reviews"
              autoPlayMs={4000}
              items={reviews.map(([n, c, q, e], i) => (
                <figure key={n} className="h-full rounded-2xl border border-slate-200/80 border-t-4 bg-surface p-6 shadow-soft" style={{ borderTopColor: ["#14a38b", "#f58a34", "#6366f1"][i] }}>
                  <p role="img" className="flex gap-0.5 text-accent-500" aria-label="5 out of 5 stars">{[0, 1, 2, 3, 4].map((k) => <Star key={k} className="h-4 w-4 fill-current" aria-hidden="true" />)}</p>
                  <blockquote className="mt-2.5 text-sm leading-relaxed text-slate-700">“{q}”</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 text-sm">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-100 text-xl">{e}</span>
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
        <Reveal className="relative overflow-hidden rounded-3xl bg-navy-gradient p-10 text-center text-white shadow-soft">
          <Paw className="absolute -left-4 -top-4 h-28 w-28 -rotate-12 text-white/10" />
          <Paw className="absolute -bottom-6 right-4 h-36 w-36 rotate-12 text-white/10" />
          <div className="relative mb-6 flex justify-center -space-x-4">
            <PetPhoto src="dog" emoji="🐕" bg="#ffe9d6" alt="" className="h-16 w-16 rounded-full ring-4 ring-slate-700" />
            <PetPhoto src="cat" emoji="🐈" bg="#e6e9ff" alt="" className="h-16 w-16 rounded-full ring-4 ring-slate-700" />
            <PetPhoto src="puppy" emoji="🐩" bg="#fde4ee" alt="" className="h-16 w-16 rounded-full ring-4 ring-slate-700" />
          </div>
          <h2 className="relative text-3xl font-bold tracking-tight text-white">Ready for stress-free pet care?</h2>
          <p className="relative mt-2 text-slate-300">Join pet owners and providers across Sri Lanka.</p>
          <div className="relative mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/providers" className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-50">Find care</Link>
            <Link href="/register?role=provider" className="rounded-xl border border-white/60 px-5 py-3 text-sm font-semibold transition hover:bg-white/10">Become a provider</Link>
          </div>
        </Reveal>
      </section>

      {/* Mobile apps */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <Reveal className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-surface p-6 shadow-soft">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight text-navy"><Smartphone className="h-5 w-5 text-brand-600" aria-hidden="true" />Get the WatchMyPaws app</h2>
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
