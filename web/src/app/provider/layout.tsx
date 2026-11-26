import AppShell from "@/components/AppShell";

export default function ProviderLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell role="Care provider" allow={["provider"]} nav={[
      { href: "/provider", label: "Dashboard", icon: "📋" },
      { href: "/provider/log", label: "Care log", icon: "✍️" },
      { href: "/provider/messages", label: "Messages", icon: "💬" },
      { href: "/provider/listing", label: "Listing", icon: "🏡" },
    ]}>{children}</AppShell>
  );
}
