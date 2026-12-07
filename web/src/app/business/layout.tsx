import AppShell from "@/components/AppShell";

export default function BusinessLayout({ children }: { children: React.ReactNode }) {
  return <AppShell role="Clinic / pet shop" allow={["business"]} nav={[{ href: "/business", label: "My listing", icon: "business" }]}>{children}</AppShell>;
}
