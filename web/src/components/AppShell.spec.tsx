import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authState, routeFetch } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import { nav } from "@/test/setup";
import AppShell, { type NavItem } from "./AppShell";

const state = vi.hoisted(() => ({ auth: null as any }));
vi.mock("@/lib/auth", () => ({ useAuth: () => state.auth }));

const items: NavItem[] = [{ href: "/owner", label: "Home", icon: "home" }, { href: "/owner/pets", label: "Pets", icon: "paw" }];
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
    render(<AppShell role="Pet owner" allow={["owner"]} nav={[{ href: "/owner", label: "Home", icon: "home" }, { href: "/providers?type=Boarding", label: "Boarding", icon: "boarding" }, { href: "/providers?type=Daycare", label: "Daycare", icon: "daycare" }]}><p>x</p></AppShell>);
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
  describe("shell chrome", () => {
    beforeEach(() => { setup(); routeFetch(fetchMock, { "/notifications?unread=true": [] }); state.auth = authState("owner"); });
    afterEach(teardown);

    it("collapses the sidebar to icons, remembers it, and expands again", async () => {
      const { unmount } = shell();
      await userEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
      expect(screen.getAllByRole("link", { name: "Pets" })[0]).toHaveAttribute("title", "Pets");
      expect(localStorage.getItem("pawslk-sidebar-collapsed")).toBe("1");
      expect(screen.queryByText("Sam Silva")).not.toBeInTheDocument();
      await userEvent.click(screen.getAllByRole("button", { name: "Sign out" })[0]);
      expect(state.auth.logout).toHaveBeenCalled();
      unmount();
      shell();
      expect(await screen.findByRole("button", { name: "Expand sidebar" })).toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: "Expand sidebar" }));
      expect(localStorage.getItem("pawslk-sidebar-collapsed")).toBe("0");
      expect(screen.getByText("Sam Silva")).toBeInTheDocument();
    });
    it("still collapses when storage is blocked", async () => {
      shell();
      const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
      await userEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
      expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeInTheDocument();
      spy.mockRestore();
    });
    it("shows breadcrumbs, a notification bell and skip link", () => {
      nav.path = "/owner/pets";
      shell();
      expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toHaveTextContent("Pet owner");
      expect(screen.getAllByRole("button", { name: "Notifications" }).length).toBeGreaterThan(0);
      expect(screen.getByRole("link", { name: "Skip to page content" })).toHaveAttribute("href", "#shell-main");
    });
    it("keeps the mobile bar to five slots with the rest under More", async () => {
      const many: NavItem[] = ["home", "paw", "calendar", "training", "messages", "boarding"].map((icon, i) => ({ href: `/owner/p${i}`, label: `Page ${i}`, icon: icon as NavItem["icon"] }));
      nav.path = "/owner/p5";
      render(<AppShell role="Pet owner" allow={["owner"]} nav={many}><p>x</p></AppShell>);
      const bottom = screen.getByRole("navigation", { name: "Mobile" });
      expect(bottom.querySelectorAll(":scope > div > a")).toHaveLength(4);
      const more = screen.getByRole("button", { name: "More" });
      expect(more.className).toContain("text-brand-700");
      await userEvent.click(more);
      expect(more).toHaveAttribute("aria-expanded", "true");
      await userEvent.click(screen.getAllByRole("link", { name: "Page 5" }).at(-1)!);
      expect(more).toHaveAttribute("aria-expanded", "false");
    });
  });
});
