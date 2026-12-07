import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { booking, calls, fail, provider, routeFetch } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import { ToastProvider } from "@/components/Toast";
import ProviderDashboard from "./page";

beforeEach(setup); afterEach(teardown);
const me = (status = "approved") => provider({ status });

describe("Provider dashboard", () => {
  it("shows a pending-approval banner until approved", async () => {
    routeFetch(fetchMock, { "/provider/me": me("pending"), "/bookings": [] });
    render(<ProviderDashboard />);
    expect(await screen.findByText(/awaiting admin approval/)).toBeInTheDocument();
  });
  it("shows a rejection notice", async () => {
    routeFetch(fetchMock, { "/provider/me": me("rejected"), "/bookings": [] });
    render(<ProviderDashboard />);
    expect(await screen.findByText(/was not approved/)).toBeInTheDocument();
  });
  it("hides the banner for approved providers and shows empty states", async () => {
    routeFetch(fetchMock, { "/provider/me": me(), "/bookings": [] });
    render(<ProviderDashboard />);
    expect(await screen.findByText("No pending requests.")).toBeInTheDocument();
    expect(screen.queryByText(/awaiting admin approval/)).not.toBeInTheDocument();
    expect(screen.getByText("No pets checked in.")).toBeInTheDocument();
  });
  it("counts bookings by stage", async () => {
    routeFetch(fetchMock, { "/provider/me": me(), "/bookings": [booking({ id: "1" }), booking({ id: "2", status: "confirmed" }), booking({ id: "3", status: "checked_in" }), booking({ id: "4", status: "completed", paid: true })] });
    render(<ProviderDashboard />);
    await screen.findByText("Pets in care");
    const stat = (label: string) => screen.getByText(label, { selector: "p" }).previousElementSibling!.textContent;
    expect([stat("Pets in care"), stat("Pending requests"), stat("Upcoming"), stat("Unpaid")]).toEqual(["1", "1", "1", "2"]);
  });
  it("puts pets in care above booking requests", async () => {
    routeFetch(fetchMock, { "/provider/me": me(), "/bookings": [booking({ id: "1" }), booking({ id: "3", status: "checked_in" })] });
    render(<ProviderDashboard />);
    const care = await screen.findByRole("heading", { name: "Pets currently in your care" });
    const requests = screen.getByRole("heading", { name: "Booking requests" });
    expect(care.compareDocumentPosition(requests) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it("confirms a request", async () => {
    routeFetch(fetchMock, { "/provider/me": me(), "/bookings": [booking({ notes: "Needs a quiet room" })], "PATCH /bookings/b1/confirm": {} });
    render(<ProviderDashboard />);
    expect(await screen.findByText(/Needs a quiet room/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(calls(fetchMock)).toContain("PATCH /bookings/b1/confirm");
  });
  it("declines a request", async () => {
    routeFetch(fetchMock, { "/provider/me": me(), "/bookings": [booking()], "PATCH /bookings/b1/decline": {} });
    render(<ProviderDashboard />);
    await userEvent.click(await screen.findByRole("button", { name: "Decline" }));
    expect(calls(fetchMock)).toContain("PATCH /bookings/b1/decline");
  });
  it("checks a confirmed booking in", async () => {
    routeFetch(fetchMock, { "/provider/me": me(), "/bookings": [booking({ status: "confirmed" })], "PATCH /bookings/b1/check-in": {} });
    render(<ProviderDashboard />);
    await userEvent.click(await screen.findByRole("button", { name: "Check in" }));
    expect(calls(fetchMock)).toContain("PATCH /bookings/b1/check-in");
  });
  it("marks a stay paid and checks out", async () => {
    routeFetch(fetchMock, { "/provider/me": me(), "/bookings": [booking({ status: "checked_in" })], "POST /bookings/b1/payment": {}, "PATCH /bookings/b1/complete": {} });
    render(<ProviderDashboard />);
    await userEvent.click(await screen.findByRole("button", { name: "Mark as paid" }));
    expect(JSON.parse(fetchMock.mock.calls.find((c) => c[0].endsWith("/payment"))![1].body)).toEqual({ paid: true });
    await userEvent.click(screen.getByRole("button", { name: "Check out" }));
    expect(calls(fetchMock)).toContain("PATCH /bookings/b1/complete");
  });
  it("shows action errors", async () => {
    routeFetch(fetchMock, { "/provider/me": me(), "/bookings": [booking()], "PATCH /bookings/b1/confirm": fail(409, "No availability on 2026-11-02") });
    render(<ProviderDashboard />);
    await userEvent.click(await screen.findByRole("button", { name: "Confirm" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No availability");
    expect(within(screen.getByRole("alert")).queryByText("Confirm")).toBeNull();
  });
});

describe("Provider dashboard feedback", () => {
  it("toasts after an action and shows a trend for upcoming arrivals", async () => {
    const today = new Date(); const day = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    routeFetch(fetchMock, { "/provider/me": me(), "/bookings": [booking({ id: "1", status: "requested" }), booking({ id: "2", status: "confirmed", fromDate: day, toDate: day })], "PATCH /bookings/1/confirm": {}, "PATCH /bookings/2/check-in": {}, "POST /bookings/2/payment": {} });
    const { container } = render(<ToastProvider><ProviderDashboard /></ToastProvider>);
    await userEvent.click(await screen.findByRole("button", { name: "Confirm" }));
    expect(await screen.findByText("Booking confirmed")).toBeInTheDocument();
    expect(screen.getByText("Needs your reply")).toBeInTheDocument();
    expect(container.querySelector("svg polyline")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Check in" }));
    expect(await screen.findByText("Pet checked in")).toBeInTheDocument();
  });
});
