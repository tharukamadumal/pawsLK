import { render, screen } from "@testing-library/react";
import { authState, booking, routeFetch } from "@/test/helpers";
import { auth, fetchMock, setup, teardown } from "@/test/page";
import { nav } from "@/test/setup";
import Messages from "./page";

vi.mock("@/lib/auth", () => ({ useAuth: () => auth.current }));
beforeEach(setup); afterEach(teardown);

describe("Owner messages", () => {
  it("explains that chat opens with a booking", async () => {
    routeFetch(fetchMock, { "/bookings": [] });
    render(<Messages />);
    expect(await screen.findByText(/Messages open once you have a booking/)).toBeInTheDocument();
  });
  it("opens the first non-declined booking by default", async () => {
    routeFetch(fetchMock, {
      "/bookings": [booking({ id: "d", status: "declined" }), booking({ id: "b1", provider: { name: "Happy Tails" } })],
      "/bookings/b1/messages": [{ id: "m", senderId: "x", text: "Welcome!", createdAt: "2026-11-02T10:00:00" }],
    });
    render(<Messages />);
    expect(await screen.findByText("Welcome!")).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(1);
  });
  it("opens the booking named in ?booking=", async () => {
    nav.search = new URLSearchParams("booking=b2");
    routeFetch(fetchMock, {
      "/bookings": [booking({ id: "b1" }), booking({ id: "b2" })],
      "/bookings/b2/messages": [{ id: "m", senderId: "x", text: "From b2", createdAt: "2026-11-02T10:00:00" }],
    });
    render(<Messages />);
    expect(await screen.findByText("From b2")).toBeInTheDocument();
  });
});
