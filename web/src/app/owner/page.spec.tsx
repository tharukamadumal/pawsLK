import { render, screen } from "@testing-library/react";
import { authState, booking, pet, routeFetch, training } from "@/test/helpers";
import { auth, fetchMock, setup, teardown } from "@/test/page";
import OwnerHome from "./page";

vi.mock("@/lib/auth", () => ({ useAuth: () => auth.current }));
beforeEach(setup); afterEach(teardown);

describe("Owner home", () => {
  it("greets the owner and shows an empty state", async () => {
    routeFetch(fetchMock, { "/bookings": [], "/pets": [] });
    render(<OwnerHome />);
    expect(screen.getByRole("heading", { name: /Hello, Sam/ })).toBeInTheDocument();
    expect(await screen.findByText(/No bookings yet/)).toBeInTheDocument();
    expect(screen.getByText(/No pets yet/)).toBeInTheDocument();
  });
  it("shows the live booking with the latest updates", async () => {
    routeFetch(fetchMock, {
      "/bookings": [booking({ id: "live", status: "checked_in" }), booking({ id: "old", status: "completed" })],
      "/pets": [pet()],
      "/bookings/live/logs": [{ id: "l1", type: "Walk", text: "35 min walk", photoUrl: null, occurredAt: "2026-11-02T09:30:00" }],
    });
    render(<OwnerHome />);
    expect(await screen.findByText("LIVE")).toBeInTheDocument();
    expect(await screen.findByText("35 min walk")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View live updates" })).toHaveAttribute("href", "/owner/bookings/live");
    expect(screen.getByText("Completed")).toBeInTheDocument();
  });
  it("offers the five main services", () => {
    routeFetch(fetchMock, { "/bookings": [], "/pets": [] });
    render(<OwnerHome />);
    expect(screen.getAllByRole("link", { name: /Pet Boarding|Pet Daycare|Pet Training|Animal Clinic|Pet Shops/ })).toHaveLength(5);
  });
  it("tracks upcoming stays after live ones and hides finished ones from pet status", async () => {
    routeFetch(fetchMock, { "/bookings": [booking({ id: "c", status: "confirmed" }), booking({ id: "l", status: "checked_in" }), booking({ id: "d", status: "completed" })], "/pets": [], "/bookings/l/logs": [] });
    render(<OwnerHome />);
    const links = await screen.findAllByRole("link", { name: /View live updates|Track/ });
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["/owner/bookings/l", "/owner/bookings/c"]);
  });
  it("shows active training requests", async () => {
    routeFetch(fetchMock, { "/bookings": [], "/pets": [], "/training-bookings": [training({ status: "confirmed" }), training({ id: "tb2", status: "completed" })] });
    render(<OwnerHome />);
    expect(await screen.findByText(/with Pawfect Academy/)).toBeInTheDocument();
    expect(screen.getAllByText(/with Pawfect Academy/)).toHaveLength(1);
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
  });
  it("offers the mobile app downloads", () => {
    routeFetch(fetchMock, { "/bookings": [], "/pets": [] });
    render(<OwnerHome />);
    expect(screen.getByRole("button", { name: "Download the Android app" })).toBeInTheDocument();
  });
  it("shows the guest demo data the same way", async () => {
    auth.current = authState("guest");
    routeFetch(fetchMock, { "/bookings": [], "/pets": [pet()] });
    render(<OwnerHome />);
    expect(await screen.findByText("Bruno")).toBeInTheDocument();
  });
});
