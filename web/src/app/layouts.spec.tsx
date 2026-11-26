import { render, screen, waitFor } from "@testing-library/react";
import { authState } from "@/test/helpers";
import { nav } from "@/test/setup";
import AdminLayout from "./admin/layout";
import BusinessLayout from "./business/layout";
import OwnerLayout from "./owner/layout";
import ProviderLayout from "./provider/layout";
import TrainerLayout from "./trainer/layout";

const state = vi.hoisted(() => ({ auth: null as any }));
vi.mock("@/lib/auth", () => ({ useAuth: () => state.auth }));

const cases = [
  ["owner", OwnerLayout, ["owner", "guest"], ["provider", "trainer", "business", "admin"], "Pet shops"],
  ["provider", ProviderLayout, ["provider"], ["owner", "guest", "trainer", "business", "admin"], "Care log"],
  ["trainer", TrainerLayout, ["trainer"], ["owner", "guest", "provider", "business", "admin"], "Profile"],
  ["business", BusinessLayout, ["business"], ["owner", "guest", "provider", "trainer", "admin"], "My listing"],
  ["admin", AdminLayout, ["admin"], ["owner", "guest", "provider", "trainer", "business"], "Add clinic/shop"],
] as const;

describe.each(cases)("%s layout", (_name, Layout, allowed, denied, navLabel) => {
  it.each(allowed)("lets %s in and shows its navigation", (role) => {
    state.auth = authState(role);
    render(<Layout><p>inside</p></Layout>);
    expect(screen.getByText("inside")).toBeInTheDocument();
    expect(screen.getAllByText(navLabel).length).toBeGreaterThan(0);
  });
  it.each(denied)("sends %s to /login", async (role) => {
    state.auth = authState(role);
    render(<Layout><p>inside</p></Layout>);
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/login"));
    expect(screen.queryByText("inside")).not.toBeInTheDocument();
  });
});
