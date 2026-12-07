import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { NavItem } from "./AppShell";

/** Home › section › details, derived from the nav so labels always match the sidebar. */
export default function Breadcrumbs({ role, nav, path }: { role: string; nav: NavItem[]; path: string }) {
  const home = nav[0];
  const section = [...nav.slice(1)].map((n) => ({ n, base: n.href.split("?")[0] }))
    .filter(({ base }) => path === base || path.startsWith(`${base}/`)).sort((a, b) => b.base.length - a.base.length)[0];
  const crumbs: { label: string; href?: string }[] = [{ label: role, href: home.href }];
  if (section) crumbs.push({ label: section.n.label, href: path === section.base ? undefined : section.n.href });
  if (section && path !== section.base) crumbs.push({ label: "Details" });
  if (crumbs.length === 1) crumbs[0].href = undefined;
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1 text-sm text-slate-500">
        {crumbs.map((c, i) => (
          <li key={c.label} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
            {c.href ? <Link href={c.href} className="font-medium hover:text-brand-700">{c.label}</Link> : <span aria-current={i === crumbs.length - 1 ? "page" : undefined} className="font-semibold text-navy">{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
