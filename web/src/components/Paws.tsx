export function Paw({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} fill="currentColor" aria-hidden>
      <ellipse cx="32" cy="42" rx="14" ry="12" />
      <ellipse cx="14" cy="26" rx="6" ry="8" transform="rotate(-20 14 26)" />
      <ellipse cx="26" cy="15" rx="6" ry="8.5" transform="rotate(-6 26 15)" />
      <ellipse cx="38" cy="15" rx="6" ry="8.5" transform="rotate(6 38 15)" />
      <ellipse cx="50" cy="26" rx="6" ry="8" transform="rotate(20 50 26)" />
    </svg>
  );
}

/** Scattered decorative paw prints */
export function PawTrail({ className = "" }: { className?: string }) {
  const spots = [
    ["6%", "12%", 34, -20], ["16%", "62%", 26, 15], ["30%", "28%", 22, -10], ["72%", "8%", 28, 20],
    ["88%", "40%", 36, -15], ["80%", "82%", 24, 10], ["48%", "86%", 30, -25], ["58%", "50%", 18, 12],
  ] as const;
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {spots.map(([l, t, s, r], i) => (
        <Paw key={i} className="absolute text-brand-500/10" style={{ left: l, top: t, width: s, height: s, transform: `rotate(${r}deg)` }} />
      ))}
    </div>
  );
}

/** Round "photo" bubble with an illustrated pet */
export function PetBubble({ emoji, bg, size = 120, className = "" }: { emoji: string; bg: string; size?: number; className?: string }) {
  return (
    <div className={`grid place-items-center rounded-full shadow-lg ring-4 ring-white ${className}`}
      style={{ width: size, height: size, background: bg, fontSize: size * 0.55 }}>
      {emoji}
    </div>
  );
}
