import { render, screen } from "@testing-library/react";
import { authState } from "@/test/helpers";
import OwnerShell from "./OwnerShell";

const state = vi.hoisted(() => ({ auth: null as any }));
vi.mock("@/lib/auth", () => ({ useAuth: () => state.auth }));

const page = () => render(<OwnerShell><p>search results</p></OwnerShell>);

describe("OwnerShell", () => {
  it.each(["owner", "guest"] as const)("keeps the owner sidebar for %s", (role) => {
    state.auth = authState(role);
    page();
    expect(screen.getByText("search results")).toBeInTheDocument();
    expect(screen.getAllByText("Pet shops").length).toBeGreaterThan(0);
    expect(screen.getAllByText("My pets").length).toBeGreaterThan(0);
  });
  it.each([null, "provider", "admin"] as const)("shows the bare page for %s", (role) => {
    state.auth = authState(role);
    page();
    expect(screen.getByText("search results")).toBeInTheDocument();
    expect(screen.queryByText("My pets")).not.toBeInTheDocument();
  });
});
