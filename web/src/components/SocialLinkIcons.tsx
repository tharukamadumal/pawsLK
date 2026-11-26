import { SOCIAL_LABELS, SocialKey, SocialLinks } from "@/lib/data";

export const SOCIAL_PATHS: Record<SocialKey, string> = {
  facebook: "M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z",
  instagram: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5zm0 2A2.5 2.5 0 1 0 14.5 12 2.5 2.5 0 0 0 12 9.5zM17.3 5.9a1.1 1.1 0 1 1-1.1 1.1 1.1 1.1 0 0 1 1.1-1.1z",
  tiktok: "M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 0 1-2.6 2.5 2.6 2.6 0 0 1-2.6-2.6c0-1.7 1.7-3 3.4-2.5V9.7c-3.5-.5-6.5 2.2-6.5 5.6 0 3.3 2.8 5.7 5.7 5.7 3.1 0 5.7-2.6 5.7-5.7V9a7.4 7.4 0 0 0 4.3 1.4V7.3s-1.9.1-3.2-1.5z",
  website: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 9h-3a15.7 15.7 0 0 0-1.2-5.2A8 8 0 0 1 18.9 11zM12 4c.8 1 1.6 3.2 1.9 7h-3.8c.3-3.8 1.1-6 1.9-7zM4.3 13h3a15.7 15.7 0 0 0 1.2 5.2A8 8 0 0 1 4.3 13zm3-2h-3a8 8 0 0 1 4.2-5.2A15.7 15.7 0 0 0 7.3 11zm4.7 9c-.8-1-1.6-3.2-1.9-7h3.8c-.3 3.8-1.1 6-1.9 7zm2.7-1.8A15.7 15.7 0 0 0 15.9 13h3a8 8 0 0 1-4.2 5.2z",
};

/** A listing's own social profiles as round icons; renders nothing when it has none. */
export default function SocialLinkIcons({ links, name, className = "" }: { links?: SocialLinks; name?: string; className?: string }) {
  const keys = (Object.keys(SOCIAL_LABELS) as SocialKey[]).filter((k) => links?.[k]);
  if (!keys.length) return null;
  return (
    <div className={`flex items-center gap-1.5 ${className}`} aria-label={name ? `${name} on social media` : "Social media"}>
      {keys.map((k) => (
        <a key={k} href={links![k]} target="_blank" rel="noopener noreferrer" aria-label={name ? `${name} on ${SOCIAL_LABELS[k]}` : SOCIAL_LABELS[k]} title={SOCIAL_LABELS[k]}
          className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-brand-600 hover:text-white">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden><path d={SOCIAL_PATHS[k]} /></svg>
        </a>
      ))}
    </div>
  );
}
