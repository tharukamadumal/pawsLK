// The five owner-facing services, shown on the home page and the owner dashboard.
export type Service = { key: string; label: string; icon: string; iconSrc?: string; desc: string; href: string; tint: string };

export const SERVICES: Service[] = [
  { key: "boarding", label: "Pet Boarding", icon: "🏡", iconSrc: "/icons/boarding.svg", desc: "Safe overnight stays", href: "/providers?type=Boarding", tint: "bg-teal-50 text-teal-700" },
  { key: "daycare", label: "Pet Daycare", icon: "🎾", desc: "Playtime while you work", href: "/providers?type=Daycare", tint: "bg-amber-50 text-amber-700" },
  { key: "training", label: "Pet Training", icon: "🎓", desc: "Trainers & training centres", href: "/trainers", tint: "bg-indigo-50 text-indigo-700" },
  { key: "clinic", label: "Animal Clinic", icon: "🏥", desc: "Vets near you", href: "/places?kind=clinic", tint: "bg-sky-50 text-sky-700" },
  { key: "shops", label: "Pet Shops", icon: "🛍️", desc: "Food, shampoo, belts, gifts, medicine", href: "/places?kind=shop", tint: "bg-rose-50 text-rose-700" },
];
