"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { Role, useAuth } from "@/lib/auth";
import SocialIcons from "./SocialIcons";
import ThemeToggle from "./ThemeToggle";
import { InShellContext } from "./shell-context";
import { Logo } from "./ui";

export type NavItem = { href: string; label: string; icon: string };

/** A nav item is active on its path; items with a query (e.g. ?type=Daycare) also need those params to match. */
function NavList({ nav, variant }: { nav: NavItem[]; variant: "side" | "bottom" }) {
  const path = usePathname();
  const sp = useSearchParams();
  const active = (href: string) => {
    const [hp, hq] = href.split("?");
    if (!(href === nav[0].href ? path === hp : path === hp || path.startsWith(`${hp}/`))) return false;
    return !hq || [...new URLSearchParams(hq)].every(([k, v]) => sp.get(k) === v);
  };
  if (variant === "side") return (
    <nav className="flex flex-col gap-1.5 overflow-y-auto pr-1">
      {nav.map((n) => (
        <Link key={n.href} href={n.href}
          className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition duration-200 ease-out ${active(n.href) ? "bg-brand-gradient text-white shadow-md ring-1 ring-inset ring-white/20" : "text-slate-600 hover:bg-brand-50/80 hover:text-navy"}`}>
          <span className="text-base">{n.icon}</span>{n.label}
        </Link>
      ))}
    </nav>
  );
  return (
    <nav className="frosted-surface fixed inset-x-3 bottom-3 z-20 flex overflow-x-auto rounded-2xl border border-white/70 bg-white/80 px-2 py-1.5 shadow-pop ring-1 ring-inset ring-white/85 backdrop-blur-md md:hidden">
      {nav.map((n) => (
        <Link key={n.href} href={n.href}
          className={`flex min-w-[4.5rem] flex-1 shrink-0 flex-col items-center rounded-xl px-2 py-1 text-[11px] transition ${active(n.href) ? "bg-brand-50 font-bold text-brand-700" : "text-slate-500 hover:text-navy"}`}>
          <span className="text-lg">{n.icon}</span>{n.label}
        </Link>
      ))}
    </nav>
  );
}

/** Layout for a signed-in area; redirects to /login unless the user has one of the `allow` roles. */
export default function AppShell({ role, allow, nav, children }:
  { role: string; allow: Role[]; nav: NavItem[]; children: React.ReactNode }) {
  const router = useRouter();
  const { user, ready, readOnly, logout } = useAuth();
  const permitted = !!user && allow.includes(user.role);

  useEffect(() => { if (ready && !permitted) router.replace("/login"); }, [ready, permitted, router]);

  if (!ready || !permitted) return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Loading…</div>;

  const signOut = () => { logout(); router.replace("/login"); };
  return (
    <InShellContext.Provider value>
      <div className="min-h-screen md:flex">
        <aside className="frosted-surface sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white/80 p-5 shadow-soft ring-1 ring-inset ring-white/85 backdrop-blur-md md:flex">
          <Logo />
          <p className="mt-6 mb-3 inline-flex items-center self-start rounded-full border border-brand-500/20 bg-brand-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700">{role}</p>
          <Suspense><NavList nav={nav} variant="side" /></Suspense>
          <div className="mt-auto space-y-3 border-t border-slate-200/80 pt-4 text-sm">
            <SocialIcons />
            <div className="flex items-center justify-between rounded-xl bg-slate-50/90 px-3 py-2 ring-1 ring-slate-200/60">
              <p className="truncate font-semibold text-navy">{user.name}</p>
              <button onClick={signOut} className="shrink-0 text-xs font-medium text-slate-500 transition hover:text-rose-600 hover:underline">Sign out</button>
            </div>
          </div>
        </aside>
        <div className="min-w-0 flex-1 pb-24 md:pb-0">
          <header className="frosted-surface sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 py-3 ring-1 ring-inset ring-white/85 backdrop-blur-md md:hidden">
            <Logo />
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button onClick={signOut} className="rounded-lg px-2.5 py-1 text-sm font-medium text-slate-500 hover:bg-slate-100">Sign out</button>
            </div>
          </header>
          <div className="hidden justify-end px-8 pt-5 md:flex">
            <ThemeToggle />
          </div>
          {readOnly && (
            <div className="border-b border-amber-200/70 bg-amber-50/90 px-4 py-2 text-center text-sm text-amber-800 backdrop-blur-sm">
              👀 Guest mode — you&apos;re viewing demo data in read-only mode. <Link href="/register" className="font-semibold underline">Create an account</Link> to use PawsLK.
            </div>
          )}
          <main className="mx-auto max-w-5xl p-4 md:p-8">{children}</main>
        </div>
        <Suspense><NavList nav={nav} variant="bottom" /></Suspense>
      </div>
    </InShellContext.Provider>
  );
}
