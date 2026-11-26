import AppShell from "@/components/AppShell";

export default function TrainerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell role="Pet trainer" allow={["trainer"]} nav={[
      { href: "/trainer", label: "Dashboard", icon: "📋" },
      { href: "/trainer/profile", label: "Profile", icon: "🎓" },
    ]}>{children}</AppShell>
  );
}
