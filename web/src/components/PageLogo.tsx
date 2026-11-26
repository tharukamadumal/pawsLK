"use client";
import ThemeToggle from "./ThemeToggle";
import { useInShell } from "./shell-context";
import { Logo } from "./ui";

/** The page header logo + theme toggle; hidden inside the signed-in shell where the shell already has them. */
export default function PageLogo() {
  if (useInShell()) return null;
  return (
    <div className="flex flex-1 items-center justify-between gap-3">
      <Logo />
      <ThemeToggle />
    </div>
  );
}
