import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { calls, fail, place, provider, routeFetch, trainer } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import Admin from "./page";

beforeEach(setup); afterEach(teardown);
const user = (id: string, role: string, status = "active") => ({ id, name: id, email: `${id}@x.com`, role, status });
const pending = { ...provider({ id: "pp1", name: "Sunny Paws", status: "pending", verificationDocs: "NIC + proof" }), user: { name: "S", email: "sunny@x.com" } };
const pendingTrainer = { ...trainer({ id: "pt1", name: "K9 Co", kind: "company", status: "pending", verificationDocs: "Certificate" }), user: { name: "K", email: "k9@x.com" } };
const pendingPlace = { ...place({ id: "pl9", name: "New Shop", kind: "shop", status: "pending", verificationDocs: "BR 123" }), user: { email: "shop@x.com" } };
const incident = { id: "i1", severity: "Medium", summary: "Missed feeding visit", status: "open", createdAt: "2026-10-25T10:00:00Z", booking: { provider: { name: "Kavindu", userId: "pu9" } } };

function routes(extra: Record<string, unknown> = {}) {
  routeFetch(fetchMock, {
    "/admin/users": [user("o1", "owner"), user("o2", "owner"), user("pu9", "provider"), user("a", "admin")],
    "/admin/providers?status=pending": [pending], "/admin/trainers?status=pending": [pendingTrainer], "/admin/places?status=pending": [pendingPlace], "/admin/incidents?status=open": [incident],
    "/admin/providers": [provider({ id: "p1", name: "Happy Tails" }), provider({ id: "p2", name: "Old Kennel", status: "inactive" }), provider({ id: "p3", name: "Pending One", status: "pending" })],
    "/admin/trainers": [trainer({ id: "t1", name: "Pawfect Academy" })],
    "/admin/places": [place({ id: "pl1", name: "City Vet" }), pendingPlace], ...extra,
  });
}

describe("Admin console", () => {
  it("shows counts from real data", async () => {
    routes();
    render(<Admin />);
    await screen.findByText("Sunny Paws");
    const stat = (label: string) => screen.getByText(label).previousElementSibling!.textContent;
    expect([stat("Owners"), stat("Providers"), stat("Trainers"), stat("Pending approvals"), stat("Open incidents")]).toEqual(["2", "1", "0", "3", "1"]);
  });
  it("lists pending providers with documents", async () => {
    routes();
    render(<Admin />);
    expect(await screen.findByText(/NIC \+ proof/)).toBeInTheDocument();
    expect(screen.getByText(/sunny@x.com/)).toBeInTheDocument();
  });
  it("approves a provider", async () => {
    routes({ "PATCH /admin/providers/pp1/approve": {} });
    render(<Admin />);
    await userEvent.click((await screen.findAllByRole("button", { name: "Approve" }))[0]);
    expect(calls(fetchMock)).toContain("PATCH /admin/providers/pp1/approve");
  });
  it("rejects a provider", async () => {
    routes({ "PATCH /admin/providers/pp1/reject": {} });
    render(<Admin />);
    await userEvent.click((await screen.findAllByRole("button", { name: "Reject" }))[0]);
    expect(calls(fetchMock)).toContain("PATCH /admin/providers/pp1/reject");
  });
  it("lists pending trainers with their type and documents", async () => {
    routes();
    render(<Admin />);
    expect(await screen.findByText("K9 Co")).toBeInTheDocument();
    expect(screen.getByText(/Training company · Colombo · Certificate · k9@x.com/)).toBeInTheDocument();
  });
  it("approves a trainer", async () => {
    routes({ "PATCH /admin/trainers/pt1/approve": {} });
    render(<Admin />);
    await screen.findByText("K9 Co");
    await userEvent.click(screen.getAllByRole("button", { name: "Approve" })[1]);
    expect(calls(fetchMock)).toContain("PATCH /admin/trainers/pt1/approve");
  });
  it("rejects a trainer", async () => {
    routes({ "PATCH /admin/trainers/pt1/reject": {} });
    render(<Admin />);
    await screen.findByText("K9 Co");
    await userEvent.click(screen.getAllByRole("button", { name: "Reject" })[1]);
    expect(calls(fetchMock)).toContain("PATCH /admin/trainers/pt1/reject");
  });
  it("resolves an incident", async () => {
    routes({ "PATCH /admin/incidents/i1/resolve": {} });
    render(<Admin />);
    await userEvent.click(await screen.findByRole("button", { name: "Resolve" }));
    expect(calls(fetchMock)).toContain("PATCH /admin/incidents/i1/resolve");
  });
  it("suspends the provider behind an incident", async () => {
    routes({ "PATCH /admin/users/pu9/suspend": {} });
    render(<Admin />);
    await userEvent.click(await screen.findByRole("button", { name: "Suspend provider" }));
    expect(calls(fetchMock)).toContain("PATCH /admin/users/pu9/suspend");
  });
  it("shows already-suspended providers as such", async () => {
    routes({ "/admin/users": [user("pu9", "provider", "suspended")] });
    render(<Admin />);
    expect(await screen.findByRole("button", { name: "Suspended" })).toBeDisabled();
  });
  it("shows empty states", async () => {
    routeFetch(fetchMock, { "/admin/users": [], "/admin/providers?status=pending": [], "/admin/trainers?status=pending": [], "/admin/places?status=pending": [], "/admin/providers": [], "/admin/trainers": [], "/admin/places": [], "/admin/incidents?status=open": [] });
    render(<Admin />);
    expect(await screen.findByText("Nothing to review.")).toBeInTheDocument();
    expect(screen.getByText("No trainers to review.")).toBeInTheDocument();
    expect(screen.getByText("No clinics or shops to review.")).toBeInTheDocument();
    expect(screen.getByText("No live listings.")).toBeInTheDocument();
    expect(screen.getByText("No open incidents.")).toBeInTheDocument();
  });
  it("shows action errors", async () => {
    routes({ "PATCH /admin/providers/pp1/approve": fail(404, "Provider not found") });
    render(<Admin />);
    await userEvent.click((await screen.findAllByRole("button", { name: "Approve" }))[0]);
    expect(await screen.findByRole("alert")).toHaveTextContent("Provider not found");
  });

  describe("clinics & shops", () => {
    it("lists pending places with type and documents", async () => {
      routes();
      render(<Admin />);
      expect(await screen.findByText(/Pet shop · Colombo · BR 123 · shop@x.com/)).toBeInTheDocument();
    });
    it("approves a place", async () => {
      routes({ "PATCH /admin/places/pl9/approve": {} });
      render(<Admin />);
      await screen.findByText(/BR 123/);
      const approve = screen.getAllByRole("button", { name: "Approve" });
      await userEvent.click(approve[approve.length - 1]);
      expect(calls(fetchMock)).toContain("PATCH /admin/places/pl9/approve");
    });
    it("rejects a place", async () => {
      routes({ "PATCH /admin/places/pl9/reject": {} });
      render(<Admin />);
      await screen.findByText(/BR 123/);
      const reject = screen.getAllByRole("button", { name: "Reject" });
      await userEvent.click(reject[reject.length - 1]);
      expect(calls(fetchMock)).toContain("PATCH /admin/places/pl9/reject");
    });
  });

  describe("manage live listings", () => {
    it("shows only active and inactive listings of every kind with their state", async () => {
      routes();
      render(<Admin />);
      expect(await screen.findByText("Happy Tails")).toBeInTheDocument();
      expect(screen.getByText("Pawfect Academy")).toBeInTheDocument();
      expect(screen.getByText("City Vet")).toBeInTheDocument();
      expect(screen.getByText("Old Kennel")).toBeInTheDocument();
      expect(screen.queryByText("Pending One")).not.toBeInTheDocument();
      expect(screen.getByText("Inactive")).toBeInTheDocument();
      expect(screen.getAllByText("Active")).toHaveLength(3);
    });
    it.each([["Happy Tails", "provider", "p1"], ["Pawfect Academy", "trainer", "t1"], ["City Vet", "place", "pl1"]])("deactivates %s", async (name, kind, id) => {
      routes({ [`PATCH /admin/listings/${kind}/${id}/deactivate`]: {} });
      render(<Admin />);
      const row = (await screen.findByText(name, { selector: "p" })).closest("div[class*='flex-wrap']") as HTMLElement;
      await userEvent.click(within(row).getByRole("button", { name: "Deactivate" }));
      expect(calls(fetchMock)).toContain(`PATCH /admin/listings/${kind}/${id}/deactivate`);
    });
    it("filters by listing type, with counts", async () => {
      routes();
      render(<Admin />);
      await screen.findByText("Happy Tails");
      expect(screen.getByRole("button", { name: "🏡 Boarding (2)" })).toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: "🏥 Clinics (1)" }));
      expect(screen.getByText("City Vet")).toBeInTheDocument();
      expect(screen.queryByText("Happy Tails")).not.toBeInTheDocument();
    });
    it("filters by state and search text", async () => {
      routes();
      render(<Admin />);
      await screen.findByText("Happy Tails");
      await userEvent.selectOptions(screen.getByLabelText("Listing state"), "inactive");
      expect(screen.getByText("Old Kennel")).toBeInTheDocument();
      expect(screen.queryByText("Happy Tails")).not.toBeInTheDocument();
      await userEvent.selectOptions(screen.getByLabelText("Listing state"), "");
      await userEvent.type(screen.getByLabelText("Search listings"), "pawfect");
      expect(screen.getByText("Pawfect Academy")).toBeInTheDocument();
      expect(screen.queryByText("City Vet")).not.toBeInTheDocument();
      await userEvent.clear(screen.getByLabelText("Search listings"));
      await userEvent.type(screen.getByLabelText("Search listings"), "zzz");
      expect(screen.getByText("No listings match these filters.")).toBeInTheDocument();
    });
    it("reactivates an inactive listing", async () => {
      routes({ "PATCH /admin/listings/provider/p2/activate": {} });
      render(<Admin />);
      await userEvent.click(await screen.findByRole("button", { name: "Reactivate" }));
      expect(calls(fetchMock)).toContain("PATCH /admin/listings/provider/p2/activate");
    });
    it("shows errors from the API", async () => {
      routes({ "PATCH /admin/listings/provider/p2/activate": fail(409, "Only inactive listings can be reactivated") });
      render(<Admin />);
      await userEvent.click(await screen.findByRole("button", { name: "Reactivate" }));
      expect(await screen.findByRole("alert")).toHaveTextContent("Only inactive listings");
    });
  });
});
