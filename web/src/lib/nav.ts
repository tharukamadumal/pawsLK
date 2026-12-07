import type { NavItem } from "@/components/AppShell";

/** Owner sidebar, also shown around the public search pages so it never disappears. */
export const ownerNav: NavItem[] = [
  { href: "/owner", label: "Home", icon: "home" },
  { href: "/owner/pets", label: "My pets", icon: "paw" },
  { href: "/owner/bookings", label: "Bookings", icon: "calendar" },
  { href: "/owner/training", label: "Training", icon: "training" },
  { href: "/owner/messages", label: "Messages", icon: "messages" },
  { href: "/providers?type=Boarding", label: "Boarding", icon: "boarding" },
  { href: "/providers?type=Daycare", label: "Daycare", icon: "daycare" },
  { href: "/trainers", label: "Find trainers", icon: "trainer" },
  { href: "/places?kind=clinic", label: "Animal clinics", icon: "clinic" },
  { href: "/places?kind=shop", label: "Pet shops", icon: "shop" },
];
