import { BadgeCheck, MapPin } from "lucide-react";
import Link from "next/link";
import FavoriteButton from "./FavoriteButton";
import SocialLinkIcons from "./SocialLinkIcons";
import { Trainer, money, trainerKindLabel } from "@/lib/data";
import { Badge, Card, Stars } from "./ui";

export default function TrainerCard({ t }: { t: Trainer }) {
  return (
    <Card className="group relative flex h-full flex-col">
      <div className="relative mb-3.5 grid h-28 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-50 via-surface to-accent-100/50 text-5xl ring-1 ring-slate-200/60">
        <FavoriteButton id={t.id} name={t.name} className="absolute right-2 top-2 z-10" />
        <span aria-hidden className="transition-transform duration-300 ease-out group-hover:scale-110">{t.emoji}</span>
      </div>
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-bold tracking-tight text-navy group-hover:text-brand-700"><Link href={`/trainers/${t.id}`} className="after:absolute after:inset-0 after:content-['']">{t.name}</Link></h3>
        <Stars rating={t.rating} reviews={t.reviews} />
      </div>
      <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />{trainerKindLabel[t.kind]} · {t.city}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge tone="green"><BadgeCheck className="h-3 w-3" aria-hidden="true" />Verified</Badge>
        {t.specialties.slice(0, 3).map((s) => <Badge key={s} tone="blue">{s}</Badge>)}
      </div>
      <p className="mt-3.5 border-t border-slate-100 pt-3 text-sm"><b className="font-extrabold text-navy">{money(t.pricePerSession)}</b> <span className="text-xs text-slate-500">/ session · {t.modes.join(", ")}</span></p>
      <SocialLinkIcons links={t.socialLinks} name={t.name} className="relative z-10 mt-3" />
    </Card>
  );
}
