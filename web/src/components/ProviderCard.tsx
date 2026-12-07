import { BadgeCheck, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import FavoriteButton from "./FavoriteButton";
import SocialLinkIcons from "./SocialLinkIcons";
import { Provider, money, typeArt } from "@/lib/data";
import { Badge, Card, Stars } from "./ui";

export default function ProviderCard({ p }: { p: Provider }) {
  return (
    <Card className="group relative flex h-full flex-col">
      <div className="relative mb-3.5 overflow-hidden rounded-xl bg-brand-50 ring-1 ring-slate-200/60">
        <Image src={typeArt[p.type]} alt={`${p.type} illustration`} width={400} height={240} unoptimized className="h-36 w-full object-cover transition duration-500 ease-out group-hover:scale-105" />
        <div className="glass absolute bottom-2 left-2 rounded-full px-2.5 py-0.5">
          <Stars rating={p.rating} reviews={p.reviews} />
        </div>
        <FavoriteButton id={p.id} name={p.name} className="absolute right-2 top-2 z-10" />
      </div>
      <h3 className="font-bold tracking-tight text-navy group-hover:text-brand-700"><Link href={`/providers/${p.id}`} className="after:absolute after:inset-0 after:content-['']">{p.name}</Link></h3>
      <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />{p.type} · {p.city}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge tone="green"><BadgeCheck className="h-3 w-3" aria-hidden="true" />Verified</Badge>
        {p.species.map((s) => <Badge key={s}>{s}</Badge>)}
      </div>
      <p className="mt-3.5 border-t border-slate-100 pt-3 text-sm"><b className="font-extrabold text-navy">{money(p.price)}</b> <span className="text-xs text-slate-500">/ night</span></p>
      <SocialLinkIcons links={p.socialLinks} name={p.name} className="relative z-10 mt-3" />
    </Card>
  );
}
