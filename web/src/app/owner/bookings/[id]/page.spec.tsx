import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Suspense } from "react";
import { authState, booking, calls, fail, routeFetch } from "@/test/helpers";
import { auth, fetchMock, setup, teardown } from "@/test/page";
import BookingDetail from "./page";

vi.mock("@/lib/auth", () => ({ useAuth: () => auth.current }));
beforeEach(setup); afterEach(teardown);
const view = () => act(async () => { render(<Suspense fallback="…"><BookingDetail params={Promise.resolve({ id: "b1" })} /></Suspense>); });
const summary = (over = {}) => ({
  date: "2026-11-03", totalUpdates: 2, counts: { Feeding: 1, Walk: 1, Sleep: 0, Medication: 0, Toilet: 0, Wellbeing: 0 }, photos: [],
  tasks: { done: 0, pending: 0, missed: [{ id: "t1", type: "Medication", title: "Joint supplement", dueAt: "2026-11-03T18:00:00", status: "missed" }] },
  timeline: [{ id: "l1", type: "Walk", text: "Lovely walk", photoUrl: null, occurredAt: "2026-11-03T09:30:00" }], ...over,
});

describe("Owner booking detail", () => {
  it("shows not found", async () => {
    routeFetch(fetchMock, { "/bookings/b1": fail(404, "Booking not found") });
    await view();
    expect(await screen.findByText("Booking not found.")).toBeInTheDocument();
  });
  it("shows a waiting message and a cancel button for requested bookings", async () => {
    routeFetch(fetchMock, { "/bookings/b1": booking(), "PATCH /bookings/b1/cancel": { status: "cancelled" } });
    await view();
    expect(await screen.findByText(/Waiting for the provider to confirm/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Cancel booking" }));
    expect(await screen.findByText("Booking cancelled.")).toBeInTheDocument();
    expect(calls(fetchMock)).toContain("PATCH /bookings/b1/cancel");
  });
  it("shows the live timeline, summary and missed-task alert for checked-in bookings", async () => {
    routeFetch(fetchMock, { "/bookings/b1": booking({ status: "checked_in" }), "/bookings/b1/summary": summary() });
    await view();
    expect(await screen.findByText("Lovely walk")).toBeInTheDocument();
    expect(screen.getByText(/Missed-task alert/).parentElement).toHaveTextContent("Joint supplement");
    expect(screen.getByText(/1 × walk/)).toBeInTheDocument();
    expect(screen.getByText(/1 task missed/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Message caregiver/ })).toHaveAttribute("href", "/owner/messages?booking=b1");
  });
  it("submits an incident report", async () => {
    routeFetch(fetchMock, { "/bookings/b1": booking({ status: "checked_in" }), "/bookings/b1/summary": summary(), "POST /bookings/b1/incidents": { id: "i" } });
    await view();
    await userEvent.click(await screen.findByRole("button", { name: "Report an incident" }));
    await userEvent.selectOptions(screen.getByLabelText("Severity"), "High");
    await userEvent.type(screen.getByLabelText("What happened?"), "Limping");
    await userEvent.click(screen.getByRole("button", { name: "Submit report" }));
    expect(await screen.findByText(/Incident reported/)).toBeInTheDocument();
    const body = JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "POST")![1].body);
    expect(body).toEqual({ severity: "High", summary: "Limping" });
  });
  it("hides cancel and incident actions from guests", async () => {
    auth.current = authState("guest");
    routeFetch(fetchMock, { "/bookings/b1": booking({ status: "checked_in" }), "/bookings/b1/summary": summary() });
    await view();
    await screen.findByText("Lovely walk");
    expect(screen.queryByRole("button", { name: "Report an incident" })).not.toBeInTheDocument();
  });
  it("explains completed and cancelled bookings", async () => {
    routeFetch(fetchMock, { "/bookings/b1": booking({ status: "completed", paid: true }) });
    await view();
    expect(await screen.findByText(/This stay is complete/)).toBeInTheDocument();
  });
});
