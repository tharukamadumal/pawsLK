import AppShell from "@/components/AppShell";
import { ownerNav } from "@/lib/nav";

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return <AppShell role="Pet owner" allow={["owner", "guest"]} nav={ownerNav}>{children}</AppShell>;
}
