import { render, screen } from "@testing-library/react";
import { booking, fail, routeFetch } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import Bookings from "./page";

beforeEach(setup); afterEach(teardown);

describe("Owner bookings", () => {
  it("lists bookings with status, price and payment", async () => {
    routeFetch(fetchMock, { "/bookings": [booking({ status: "confirmed", paid: true })] });
    render(<Bookings />);
    expect(await screen.findByText("Happy Tails")).toBeInTheDocument();
    expect(screen.getByText("LKR 10,500")).toBeInTheDocument();
    expect(screen.getByText("Paid")).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/owner/bookings/b1");
  });
  it("shows an empty state", async () => {
    routeFetch(fetchMock, { "/bookings": [] });
    render(<Bookings />);
    expect(await screen.findByText("No bookings yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Find care" })).toHaveAttribute("href", "/providers");
  });
  it("shows API errors", async () => {
    routeFetch(fetchMock, { "/bookings": fail(500, "Server down") });
    render(<Bookings />);
    expect(await screen.findByText("Server down")).toBeInTheDocument();
  });
});
