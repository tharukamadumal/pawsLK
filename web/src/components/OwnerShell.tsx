"use client";
import { useAuth } from "@/lib/auth";
import { ownerNav } from "@/lib/nav";
import AppShell from "./AppShell";

/** Keeps the owner sidebar around public search pages for signed-in owners and guests; everyone else gets the bare page. */
export default function OwnerShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (user?.role === "owner" || user?.role === "guest") return <AppShell role="Pet owner" allow={["owner", "guest"]} nav={ownerNav}>{children}</AppShell>;
  return <>{children}</>;
}
