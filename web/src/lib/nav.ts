import type { NavItem } from "@/components/AppShell";

/** Owner sidebar, also shown around the public search pages so it never disappears. */
export const ownerNav: NavItem[] = [
  { href: "/owner", label: "Home", icon: "🏠" },
  { href: "/owner/pets", label: "My pets", icon: "🐾" },
  { href: "/owner/bookings", label: "Bookings", icon: "📅" },
  { href: "/owner/training", label: "Training", icon: "🎓" },
  { href: "/owner/messages", label: "Messages", icon: "💬" },
  { href: "/providers?type=Boarding", label: "Boarding", icon: "🏡" },
  { href: "/providers?type=Daycare", label: "Daycare", icon: "🎾" },
  { href: "/trainers", label: "Find trainers", icon: "🧑‍🏫" },
  { href: "/places?kind=clinic", label: "Animal clinics", icon: "🏥" },
  { href: "/places?kind=shop", label: "Pet shops", icon: "🛍️" },
];
