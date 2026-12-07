import AppShell from "@/components/AppShell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AppShell role="Admin" allow={["admin"]} nav={[{ href: "/admin", label: "Console", icon: "admin" }, { href: "/admin/places/new", label: "Add clinic/shop", icon: "add" }]}>{children}</AppShell>;
}
