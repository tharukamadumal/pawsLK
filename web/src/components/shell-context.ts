"use client";
import { createContext, useContext } from "react";

/** True inside AppShell, so pages can drop their own logo header (the sidebar already has one). */
export const InShellContext = createContext(false);
export const useInShell = () => useContext(InShellContext);
