import { BadgeCheck, MapPin } from "lucide-react";
import Link from "next/link";
import FavoriteButton from "./FavoriteButton";
import SocialLinkIcons from "./SocialLinkIcons";
import { Place, placeKindLabel } from "@/lib/data";
import { openStatus } from "@/lib/hours";
import { assetUrl } from "@/lib/api";
import { Badge, Card } from "./ui";

export default function PlaceCard({ p, now = new Date() }: { p: Place; now?: Date }) {
  const status = openStatus(p.openingHours, p.holidays, now);
  return (
    <Card className="group relative flex h-full flex-col">
      <div className="relative mb-3.5 grid h-32 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-50 via-surface to-slate-100 text-5xl ring-1 ring-slate-200/60">
        <FavoriteButton id={p.id} name={p.name} className="absolute right-2 top-2 z-10" />
        {p.photos[0]
          ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={assetUrl(p.photos[0])} alt={`${p.name} photo`} className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105" />
          : <span className="transition-transform duration-300 ease-out group-hover:scale-115 group-hover:rotate-6" aria-hidden>{p.emoji}</span>}
      </div>
      <h3 className="font-bold tracking-tight text-navy group-hover:text-brand-700"><Link href={`/places/${p.id}`} className="after:absolute after:inset-0 after:content-['']">{p.name}</Link></h3>
      <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />{placeKindLabel[p.kind]} · {p.city}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge tone="green"><BadgeCheck className="h-3 w-3" aria-hidden="true" />Verified</Badge>
        {status && <Badge tone={status.open ? "green" : "red"}>{status.open ? "Open now" : "Closed now"}</Badge>}
        <Badge tone={p.appointmentRequired ? "amber" : "blue"}>{p.appointmentRequired ? "By appointment" : "Walk-in"}</Badge>
      </div>
      {p.offerings.length > 0 && <p className="mt-3 line-clamp-1 text-xs font-medium text-slate-600">{p.offerings.slice(0, 3).join(" · ")}</p>}
      <SocialLinkIcons links={p.socialLinks} name={p.name} className="relative z-10 mt-3" />
    </Card>
  );
}
