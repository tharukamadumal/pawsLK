import { SITE } from "@/lib/site";
import { SOCIAL_PATHS } from "./SocialLinkIcons";


/** WatchMyPaws' own Facebook and Instagram. `dark` is for light backgrounds. */
export default function SocialIcons({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {(["facebook", "instagram"] as const).map((k) => (
        <a key={k} href={SITE[k]} target="_blank" rel="noopener noreferrer" aria-label={`WatchMyPaws on ${k === "facebook" ? "Facebook" : "Instagram"}`}
          className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-brand-600 hover:text-white">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden><path d={SOCIAL_PATHS[k]} /></svg>
        </a>
      ))}
    </div>
  );
}
