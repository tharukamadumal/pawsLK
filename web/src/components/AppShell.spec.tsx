import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authState } from "@/test/helpers";
import { nav } from "@/test/setup";
import AppShell from "./AppShell";

const state = vi.hoisted(() => ({ auth: null as any }));
vi.mock("@/lib/auth", () => ({ useAuth: () => state.auth }));

const items = [{ href: "/owner", label: "Home", icon: "🏠" }, { href: "/owner/pets", label: "Pets", icon: "🐾" }];
const shell = () => render(<AppShell role="Pet owner" allow={["owner", "guest"]} nav={items}><p>secret page</p></AppShell>);

describe("AppShell", () => {
  it("shows a loader until the session is restored", () => {
    state.auth = authState(null, { ready: false });
    shell();
    expect(screen.getByText("Loading…")).toBeInTheDocument();
    expect(nav.replace).not.toHaveBeenCalled();
  });
  it("redirects anonymous visitors to /login", async () => {
    state.auth = authState(null);
    shell();
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/login"));
    expect(screen.queryByText("secret page")).not.toBeInTheDocument();
  });
  it("redirects users with the wrong role", async () => {
    state.auth = authState("provider");
    shell();
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/login"));
    expect(screen.queryByText("secret page")).not.toBeInTheDocument();
  });
  it("renders content, nav and the user name for an allowed role", () => {
    state.auth = authState("owner");
    shell();
    expect(screen.getByText("secret page")).toBeInTheDocument();
    expect(screen.getAllByText("Pets").length).toBeGreaterThan(0);
    expect(screen.getByText("Sam Silva")).toBeInTheDocument();
    expect(screen.queryByText(/Guest mode/)).not.toBeInTheDocument();
  });
  it("shows the read-only banner to guests", () => {
    state.auth = authState("guest");
    shell();
    expect(screen.getByText(/Guest mode/)).toBeInTheDocument();
  });
  it("signs out and returns to /login", async () => {
    state.auth = authState("owner");
    shell();
    await userEvent.click(screen.getAllByRole("button", { name: "Sign out" })[0]);
    expect(state.auth.logout).toHaveBeenCalled();
    expect(nav.replace).toHaveBeenCalledWith("/login");
  });
  it("tells same-path items apart by their query", () => {
    state.auth = authState("owner");
    nav.path = "/providers";
    nav.search = new URLSearchParams("type=Daycare");
    render(<AppShell role="Pet owner" allow={["owner"]} nav={[{ href: "/owner", label: "Home", icon: "🏠" }, { href: "/providers?type=Boarding", label: "Boarding", icon: "🏡" }, { href: "/providers?type=Daycare", label: "Daycare", icon: "🎾" }]}><p>x</p></AppShell>);
    expect(screen.getAllByRole("link", { name: /Daycare/ })[0].className).toContain("bg-brand-gradient");
    expect(screen.getAllByRole("link", { name: /Boarding/ })[0].className).not.toContain("bg-brand-gradient");
  });
  it("shows WatchMyPaws social links in the sidebar", () => {
    state.auth = authState("owner");
    shell();
    expect(screen.getByRole("link", { name: "WatchMyPaws on Facebook" })).toBeInTheDocument();
  });
  it("highlights the active nav item", () => {
    state.auth = authState("owner");
    nav.path = "/owner/pets";
    shell();
    expect(screen.getAllByRole("link", { name: /Pets/ })[0].className).toContain("bg-brand-gradient");
  });
});
