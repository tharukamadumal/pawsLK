import AppShell from "@/components/AppShell";

export default function ProviderLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell role="Care provider" allow={["provider"]} nav={[
      { href: "/provider", label: "Dashboard", icon: "dashboard" },
      { href: "/provider/log", label: "Care log", icon: "log" },
      { href: "/provider/messages", label: "Messages", icon: "messages" },
      { href: "/provider/listing", label: "Listing", icon: "business" },
    ]}>{children}</AppShell>
  );
}
