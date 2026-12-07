import { render } from "@testing-library/react";
import axe from "axe-core";
import { authState, routeFetch } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import Home from "./page";
import AppShell from "@/components/AppShell";
import FilterBar from "@/components/FilterBar";
import { nav } from "@/test/setup";

const state = vi.hoisted(() => ({ auth: null as any }));
vi.mock("@/lib/auth", () => ({ useAuth: () => state.auth }));
beforeEach(() => { setup(); routeFetch(fetchMock, { "/providers": [], "/trainers": [], "/notifications?unread=true": [] }); });
afterEach(teardown);

// jsdom can't compute colours or layout, so contrast and region rules are checked in the browser instead.
const run = async (el: Element) => (await axe.run(el, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } })).violations;
const summary = (v: axe.Result[]) => v.map((x) => `${x.id}: ${x.nodes.map((n) => n.html.slice(0, 80)).join(" | ")}`);

describe("accessibility (axe)", () => {
  it("landing page has no violations", async () => {
    state.auth = authState(null);
    const { container } = render(<Home />);
    expect(summary(await run(container))).toEqual([]);
  });
  it("signed-in shell has no violations", async () => {
    state.auth = authState("owner");
    nav.path = "/owner";
    const { container } = render(<AppShell role="Pet owner" allow={["owner"]} nav={[{ href: "/owner", label: "Home", icon: "home" }, { href: "/owner/pets", label: "Pets", icon: "paw" }]}><h1>Hi</h1></AppShell>);
    expect(summary(await run(container))).toEqual([]);
  });
  it("filter bar has no violations", async () => {
    nav.path = "/providers";
    nav.search = new URLSearchParams("q=x&type=Daycare");
    const { container } = render(<FilterBar fields={[{ kind: "search", name: "q", label: "Search", placeholder: "Search" }, { kind: "select", name: "s", label: "Pet", options: ["Dogs"], anyLabel: "Any" }, { kind: "chips", name: "type", label: "Service", options: ["Daycare"], anyLabel: "All" }]} />);
    expect(summary(await run(container))).toEqual([]);
  });
});
