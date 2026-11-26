import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authState, calls, fail, routeFetch, training } from "@/test/helpers";
import { auth, fetchMock, setup, teardown } from "@/test/page";
import OwnerTraining from "./page";

vi.mock("@/lib/auth", () => ({ useAuth: () => auth.current }));
beforeEach(setup); afterEach(teardown);

describe("Owner training", () => {
  it("shows an empty state", async () => {
    routeFetch(fetchMock, { "/training-bookings": [] });
    render(<OwnerTraining />);
    expect(await screen.findByText(/No training requests yet/)).toBeInTheDocument();
  });
  it("lists requests with trainer, programme, price and status", async () => {
    routeFetch(fetchMock, { "/training-bookings": [training()] });
    render(<OwnerTraining />);
    expect(await screen.findByText("Pawfect Academy")).toBeInTheDocument();
    expect(screen.getByText(/Obedience · 4 sessions from 10 Nov · At centre/)).toBeInTheDocument();
    expect(screen.getByText("LKR 18,000")).toBeInTheDocument();
    expect(screen.getByText("Requested")).toBeInTheDocument();
  });
  it("tells the owner what happens after confirmation", async () => {
    routeFetch(fetchMock, { "/training-bookings": [training({ status: "confirmed", sessions: 1 })] });
    render(<OwnerTraining />);
    expect(await screen.findByText(/the trainer will contact you/)).toBeInTheDocument();
    expect(screen.getByText(/1 session from/)).toBeInTheDocument();
  });
  it("cancels a request", async () => {
    routeFetch(fetchMock, { "/training-bookings": [training()], "PATCH /training-bookings/tb1/cancel": {} });
    render(<OwnerTraining />);
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(await screen.findByText("Request cancelled.")).toBeInTheDocument();
    expect(calls(fetchMock)).toContain("PATCH /training-bookings/tb1/cancel");
  });
  it("hides cancel for finished requests and for guests", async () => {
    routeFetch(fetchMock, { "/training-bookings": [training({ status: "completed", paid: true })] });
    render(<OwnerTraining />);
    await screen.findByText("Completed");
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
  });
  it("hides cancel from guests", async () => {
    auth.current = authState("guest");
    routeFetch(fetchMock, { "/training-bookings": [training()] });
    render(<OwnerTraining />);
    await screen.findByText("Pawfect Academy");
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
  });
  it("shows cancel errors", async () => {
    routeFetch(fetchMock, { "/training-bookings": [training()], "PATCH /training-bookings/tb1/cancel": fail(409, "Cannot cancel a request that is completed") });
    render(<OwnerTraining />);
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Cannot cancel");
  });
  it("shows API load errors", async () => {
    routeFetch(fetchMock, { "/training-bookings": fail(500, "Server down") });
    render(<OwnerTraining />);
    expect(await screen.findByText("Server down")).toBeInTheDocument();
  });
});
