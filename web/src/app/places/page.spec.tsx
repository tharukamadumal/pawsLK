import { render, screen } from "@testing-library/react";
import { calls, place, routeFetch } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import { nav } from "@/test/setup";
import Places from "./page";

beforeEach(setup); afterEach(teardown);

describe("Places search page", () => {
  it("lists places from the API and invites owners to list theirs", async () => {
    routeFetch(fetchMock, { "/places": [place({ id: "a", name: "A Vet" }), place({ id: "b", name: "B Shop", kind: "shop" })] });
    render(<Places />);
    expect(await screen.findByText("2 places found")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Own a clinic or shop/ })).toHaveAttribute("href", "/register?role=business");
  });
  it("says what pet shops sell", async () => {
    routeFetch(fetchMock, { "/places": [] });
    render(<Places />);
    expect(screen.getByText(/pet food, shampoo, belts, gifts and medicine/)).toBeInTheDocument();
    await screen.findByText("0 places found");
  });
  it("passes URL filters to the API and shows them in the form", async () => {
    nav.search = new URLSearchParams("q=colombo&kind=shop&offering=food&appointment=walk-in");
    routeFetch(fetchMock, { "/places?q=colombo&kind=shop&offering=food&appointment=walk-in": [place()] });
    render(<Places />);
    expect(await screen.findByText("1 place found")).toBeInTheDocument();
    expect(calls(fetchMock)).toContain("GET /places?q=colombo&kind=shop&offering=food&appointment=walk-in");
    expect(screen.getByLabelText("Type")).toHaveValue("shop");
    expect(screen.getByLabelText("Service or item")).toHaveValue("food");
    expect(screen.getByLabelText("Appointment")).toHaveValue("walk-in");
  });
  it("filters to places that are open right now", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-02T10:00:00")); // Monday
    nav.search = new URLSearchParams("open=1");
    const open = place({ id: "o", name: "Open Vet" });
    const closed = place({ id: "c", name: "Closed Vet", openingHours: { mon: { open: "13:00", close: "17:00" } } });
    const noHours = place({ id: "n", name: "No Hours Vet", openingHours: {} });
    routeFetch(fetchMock, { "/places": [open, closed, noHours] });
    render(<Places />);
    expect(await screen.findByText("1 place found")).toBeInTheDocument();
    expect(screen.getByText("Open Vet")).toBeInTheDocument();
    expect(screen.queryByText("Closed Vet")).not.toBeInTheDocument();
    expect(screen.queryByText("No Hours Vet")).not.toBeInTheDocument();
    vi.useRealTimers();
  });
  it("shows an empty state", async () => {
    routeFetch(fetchMock, { "/places": [] });
    render(<Places />);
    expect(await screen.findByText(/No places match/)).toBeInTheDocument();
  });
});
