import Link from "next/link";
import SocialLinkIcons from "./SocialLinkIcons";
import { Provider, money, typeArt } from "@/lib/data";
import { Badge, Card, Stars } from "./ui";

export default function ProviderCard({ p }: { p: Provider }) {
  return (
    <Card className="group relative flex h-full flex-col">
      <div className="relative mb-3.5 overflow-hidden rounded-xl bg-brand-50/60 ring-1 ring-slate-200/60">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={typeArt[p.type]} alt={`${p.type} illustration`} className="h-36 w-full object-cover transition duration-500 ease-out group-hover:scale-110" />
        <div className="glass absolute right-2 top-2 rounded-full px-2.5 py-0.5 shadow-2xs">
          <Stars rating={p.rating} reviews={p.reviews} />
        </div>
      </div>
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-extrabold tracking-tight text-navy group-hover:text-brand-700"><Link href={`/providers/${p.id}`} className="after:absolute after:inset-0 after:content-['']">{p.name}</Link></h3>
      </div>
      <p className="mt-1 text-xs font-medium text-slate-500">{p.type} · {p.city}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge tone="green">✓ Verified</Badge>
        {p.species.map((s) => <Badge key={s}>{s}</Badge>)}
      </div>
      <p className="mt-3.5 border-t border-slate-100 pt-3 text-sm"><b className="font-extrabold text-navy">{money(p.price)}</b> <span className="text-xs text-slate-500">/ night</span></p>
      <SocialLinkIcons links={p.socialLinks} name={p.name} className="relative z-10 mt-3" />
    </Card>
  );
}
