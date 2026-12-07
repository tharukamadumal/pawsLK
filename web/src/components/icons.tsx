import {
  BedDouble, CalendarDays, ClipboardList, Dog, GraduationCap, House, MessageCircle, PawPrint, PenLine,
  Plus, ShieldCheck, ShoppingBag, Stethoscope, Store, Volleyball, type LucideIcon,
} from "lucide-react";

/** One icon set for nav and service tiles; keeps stroke weight consistent. */
export const ICONS = {
  home: House,
  paw: PawPrint,
  calendar: CalendarDays,
  training: GraduationCap,
  messages: MessageCircle,
  boarding: BedDouble,
  daycare: Volleyball,
  trainer: Dog,
  clinic: Stethoscope,
  shop: ShoppingBag,
  business: Store,
  dashboard: ClipboardList,
  log: PenLine,
  admin: ShieldCheck,
  add: Plus,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  const Cmp = ICONS[name];
  return <Cmp className={className} aria-hidden="true" strokeWidth={2} />;
}
