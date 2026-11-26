import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import React from "react";

// A slow CI/dev machine shouldn't fail async lookups at the 1s default.
configure({ asyncUtilTimeout: 4000 });

afterEach(() => { cleanup(); localStorage.clear(); });

// next/link and next/navigation need the app router; stub them for unit tests.
export const nav = { push: vi.fn(), replace: vi.fn(), path: "/", search: new URLSearchParams() };
vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: any) => React.createElement("a", { href, ...rest }, children) }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: nav.push, replace: nav.replace }),
  usePathname: () => nav.path,
  useSearchParams: () => nav.search,
}));
beforeEach(() => { nav.push.mockReset(); nav.replace.mockReset(); nav.path = "/"; nav.search = new URLSearchParams(); });
