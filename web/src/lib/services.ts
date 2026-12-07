// The five owner-facing services, shown on the home page and the owner dashboard.
import type { IconName } from "@/components/icons";

export type Service = { key: string; label: string; icon: IconName; desc: string; href: string; tint: string };

export const SERVICES: Service[] = [
  { key: "boarding", label: "Pet Boarding", icon: "boarding", desc: "Safe overnight stays", href: "/providers?type=Boarding", tint: "bg-teal-50 text-teal-700" },
  { key: "daycare", label: "Pet Daycare", icon: "daycare", desc: "Playtime while you work", href: "/providers?type=Daycare", tint: "bg-amber-50 text-amber-700" },
  { key: "training", label: "Pet Training", icon: "training", desc: "Trainers & training centres", href: "/trainers", tint: "bg-indigo-50 text-indigo-700" },
  { key: "clinic", label: "Animal Clinic", icon: "clinic", desc: "Vets near you", href: "/places?kind=clinic", tint: "bg-sky-50 text-sky-700" },
  { key: "shops", label: "Pet Shops", icon: "shop", desc: "Food, shampoo, belts, gifts, medicine", href: "/places?kind=shop", tint: "bg-rose-50 text-rose-700" },
];
