import { render, screen } from "@testing-library/react";
import { booking, routeFetch } from "@/test/helpers";
import { auth, fetchMock, setup, teardown } from "@/test/page";
import ProviderMessages from "./page";

vi.mock("@/lib/auth", () => ({ useAuth: () => auth.current }));
beforeEach(setup); afterEach(teardown);

describe("Provider messages", () => {
  it("explains the empty state", async () => {
    routeFetch(fetchMock, { "/bookings": [] });
    render(<ProviderMessages />);
    expect(await screen.findByText(/Messages open once you have a booking request/)).toBeInTheDocument();
  });
  it("opens the chat for the first booking, titled with the owner", async () => {
    routeFetch(fetchMock, { "/bookings": [booking({ id: "b1" })], "/bookings/b1/messages": [{ id: "m", senderId: "o", text: "Hi!", createdAt: "2026-11-02T10:00:00" }] });
    render(<ProviderMessages />);
    expect(await screen.findByText("Hi!")).toBeInTheDocument();
    expect(screen.getByText(/Olive Owner · Bruno's stay/)).toBeInTheDocument();
  });
});
