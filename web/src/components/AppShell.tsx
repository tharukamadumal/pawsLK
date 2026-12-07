"use client";
import { Eye, Ellipsis, LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Role, useAuth } from "@/lib/auth";
import Breadcrumbs from "./Breadcrumbs";
import { Spinner } from "./feedback";
import { Icon, type IconName } from "./icons";
import NotificationBell from "./NotificationBell";
import SocialIcons from "./SocialIcons";
import ThemeToggle from "./ThemeToggle";
import { InShellContext } from "./shell-context";
import { Logo } from "./ui";

export type NavItem = { href: string; label: string; icon: IconName };

const COLLAPSE_KEY = "pawslk-sidebar-collapsed";
const BOTTOM_SLOTS = 5;

/** A nav item is active on its path; items with a query (e.g. ?type=Daycare) also need those params to match. */
function useActive(nav: NavItem[]) {
  const path = usePathname();
  const sp = useSearchParams();
  return (href: string) => {
    const [hp, hq] = href.split("?");
    if (!(href === nav[0].href ? path === hp : path === hp || path.startsWith(`${hp}/`))) return false;
    return !hq || [...new URLSearchParams(hq)].every(([k, v]) => sp.get(k) === v);
  };
}

function SideNav({ nav, collapsed }: { nav: NavItem[]; collapsed: boolean }) {
  const active = useActive(nav);
  return (
    <nav aria-label="Sidebar" className="flex flex-col gap-1.5 overflow-y-auto pr-1">
      {nav.map((n) => (
        <Link key={n.href} href={n.href} title={collapsed ? n.label : undefined} aria-label={collapsed ? n.label : undefined}
          className={`flex items-center gap-3 rounded-xl py-2.5 text-sm font-semibold transition duration-200 ease-out ${collapsed ? "justify-center px-0" : "px-3.5"} ${active(n.href) ? "bg-brand-gradient text-white shadow-sm" : "text-slate-600 hover:bg-brand-50 hover:text-navy"}`}>
          <Icon name={n.icon} className="h-[18px] w-[18px] shrink-0" />{!collapsed && n.label}
        </Link>
      ))}
    </nav>
  );
}

function BottomNav({ nav }: { nav: NavItem[] }) {
  const active = useActive(nav);
  const [more, setMore] = useState(false);
  const overflow = nav.length > BOTTOM_SLOTS;
  const shown = overflow ? nav.slice(0, BOTTOM_SLOTS - 1) : nav;
  const hidden = overflow ? nav.slice(BOTTOM_SLOTS - 1) : [];
  const item = (n: NavItem) => (
    <Link key={n.href} href={n.href} onClick={() => setMore(false)}
      className={`flex min-w-0 flex-1 flex-col items-center rounded-xl px-2 py-1 text-xs transition ${active(n.href) ? "bg-brand-50 font-bold text-brand-700" : "text-slate-600 hover:text-navy"}`}>
      <Icon name={n.icon} className="mb-0.5 h-5 w-5" /><span className="max-w-full truncate">{n.label}</span>
    </Link>
  );
  return (
    <nav aria-label="Mobile" className="glass fixed inset-x-3 bottom-3 z-20 rounded-2xl px-2 py-1.5 shadow-pop md:hidden">
      {more && (
        <div className="animate-pop-in absolute inset-x-0 bottom-full mb-2 grid grid-cols-3 gap-1 rounded-2xl border border-slate-200/80 bg-surface p-2 shadow-pop">{hidden.map(item)}</div>
      )}
      <div className="flex">
        {shown.map(item)}
        {overflow && (
          <button type="button" onClick={() => setMore((m) => !m)} aria-expanded={more}
            className={`flex min-w-0 flex-1 flex-col items-center rounded-xl px-2 py-1 text-xs transition ${hidden.some((n) => active(n.href)) ? "bg-brand-50 font-bold text-brand-700" : "text-slate-600 hover:text-navy"}`}>
            <Ellipsis className="mb-0.5 h-5 w-5" aria-hidden="true" />More
          </button>
        )}
      </div>
    </nav>
  );
}

/** Layout for a signed-in area; redirects to /login unless the user has one of the `allow` roles. */
export default function AppShell({ role, allow, nav, children }:
  { role: string; allow: Role[]; nav: NavItem[]; children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const { user, ready, readOnly, logout } = useAuth();
  const permitted = !!user && allow.includes(user.role);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => { if (ready && !permitted) router.replace("/login"); }, [ready, permitted, router]);
  useEffect(() => { try { setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1"); } catch { /* default expanded */ } }, []);

  if (!ready || !permitted) return <div role="status" className="grid min-h-screen place-items-center text-sm text-slate-500"><span className="inline-flex items-center gap-2"><Spinner className="h-4 w-4 text-brand-600" />Loading…</span></div>;

  const signOut = () => { logout(); router.replace("/login"); };
  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    try { localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0"); } catch { /* still collapses for this view */ }
  };
  const initials = user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <InShellContext.Provider value>
      <a href="#shell-main" className="skip-link">Skip to page content</a>
      <div className="min-h-screen md:flex">
        <aside className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-slate-200/80 bg-surface py-5 transition-[width] duration-200 motion-reduce:transition-none md:flex ${collapsed ? "w-[4.5rem] px-3" : "w-64 px-5"}`}>
          {collapsed ? <Link href={nav[0].href} aria-label="Home" className="mx-auto"><Image src="/logo-mark.png" alt="" width={36} height={36} className="h-9 w-9 object-contain" /></Link> : <Logo />}
          {!collapsed && <p className="mt-6 mb-3 inline-flex items-center self-start rounded-full border border-brand-500/20 bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700">{role}</p>}
          <div className={collapsed ? "mt-6" : ""}><Suspense><SideNav nav={nav} collapsed={collapsed} /></Suspense></div>
          <div className="mt-auto space-y-3 border-t border-slate-200/80 pt-4 text-sm">
            {!collapsed && <SocialIcons />}
            {collapsed ? (
              <button onClick={signOut} aria-label="Sign out" title="Sign out" className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-slate-50 text-slate-600 ring-1 ring-slate-200/60 transition hover:text-rose-600"><LogOut className="h-4 w-4" aria-hidden="true" /></button>
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200/60">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-700" aria-hidden="true">{initials}</span>
                <p className="min-w-0 flex-1 truncate font-semibold text-navy">{user.name}</p>
                <button onClick={signOut} className="shrink-0 text-xs font-medium text-slate-500 transition hover:text-rose-600 hover:underline">Sign out</button>
              </div>
            )}
          </div>
        </aside>
        <div className="min-w-0 flex-1 pb-24 md:pb-0">
          <header className="glass sticky top-0 z-20 flex items-center justify-between border-x-0 border-t-0 px-4 py-3 md:hidden">
            <Logo />
            <div className="flex items-center gap-2">
              <NotificationBell />
              <ThemeToggle />
              <button onClick={signOut} className="rounded-lg px-2.5 py-1 text-sm font-medium text-slate-500 hover:bg-slate-100">Sign out</button>
            </div>
          </header>
          <div className="hidden items-center justify-between gap-4 px-8 pt-5 md:flex">
            <div className="flex items-center gap-3">
              <button type="button" onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-pressed={collapsed}
                className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-surface text-slate-600 transition hover:border-brand-500/40 hover:text-brand-700">
                {collapsed ? <PanelLeftOpen className="h-5 w-5" aria-hidden="true" /> : <PanelLeftClose className="h-5 w-5" aria-hidden="true" />}
              </button>
              <Breadcrumbs role={role} nav={nav} path={path} />
            </div>
            <div className="flex items-center gap-2"><NotificationBell /><ThemeToggle /></div>
          </div>
          {readOnly && (
            <div className="border-b border-amber-200/70 bg-amber-50 px-4 py-2 text-center text-sm text-amber-800">
              <Eye className="mr-1 inline h-4 w-4" aria-hidden="true" />Guest mode — you&apos;re viewing demo data in read-only mode. <Link href="/register" className="font-semibold underline">Create an account</Link> to use PawsLK.
            </div>
          )}
          <main id="shell-main" tabIndex={-1} className="mx-auto max-w-5xl p-4 md:p-8">{children}</main>
        </div>
        <Suspense><BottomNav nav={nav} /></Suspense>
      </div>
    </InShellContext.Provider>
  );
}
