import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { fail, place, routeFetch } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import Business from "./page";

beforeEach(setup); afterEach(teardown);

describe("Business listing page", () => {
  it("shows the pending banner", async () => {
    routeFetch(fetchMock, { "/place/me": place({ status: "pending" }) });
    render(<Business />);
    expect(await screen.findByText(/awaiting admin approval/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "View public page" })).not.toBeInTheDocument();
  });
  it("shows rejected and deactivated notices", async () => {
    routeFetch(fetchMock, { "/place/me": place({ status: "rejected" }) });
    const { unmount } = render(<Business />);
    expect(await screen.findByText(/was not approved/)).toBeInTheDocument();
    unmount();
    routeFetch(fetchMock, { "/place/me": place({ status: "inactive" }) });
    render(<Business />);
    expect(await screen.findByText(/deactivated by an admin/)).toBeInTheDocument();
  });
  it("links approved listings to their public page", async () => {
    routeFetch(fetchMock, { "/place/me": place() });
    render(<Business />);
    expect(await screen.findByRole("link", { name: "View public page" })).toHaveAttribute("href", "/places/pl1");
    expect(screen.queryByText(/awaiting admin approval/)).not.toBeInTheDocument();
  });
  it("saves changes with PUT /place/me", async () => {
    routeFetch(fetchMock, { "/place/me": place(), "PUT /place/me": {} });
    render(<Business />);
    const about = await screen.findByLabelText("About");
    await userEvent.clear(about); await userEvent.type(about, "New text");
    await userEvent.click(screen.getByRole("button", { name: "Save listing" }));
    expect(await screen.findByRole("status", { name: "" })).toHaveTextContent("Saved ✓");
    const body = JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "PUT")![1].body);
    expect(body).toMatchObject({ about: "New text", name: "City Vet", kind: "clinic" });
  });
  it("shows save errors from the API", async () => {
    routeFetch(fetchMock, { "/place/me": place(), "PUT /place/me": fail(400, "A listing can have at most 6 photos") });
    render(<Business />);
    await userEvent.click(await screen.findByRole("button", { name: "Save listing" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("at most 6 photos");
  });
});
