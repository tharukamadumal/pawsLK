import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { calls, fail, routeFetch, trainer, training } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import TrainerDashboard from "./page";

beforeEach(setup); afterEach(teardown);
const stat = (label: string) => screen.getByText(label, { selector: "p" }).previousElementSibling!.textContent;

describe("Trainer dashboard", () => {
  it("shows a pending banner until approved", async () => {
    routeFetch(fetchMock, { "/trainer/me": trainer({ status: "pending" }), "/training-bookings": [] });
    render(<TrainerDashboard />);
    expect(await screen.findByText(/awaiting admin approval/)).toBeInTheDocument();
  });
  it("shows a rejection notice", async () => {
    routeFetch(fetchMock, { "/trainer/me": trainer({ status: "rejected" }), "/training-bookings": [] });
    render(<TrainerDashboard />);
    expect(await screen.findByText(/was not approved/)).toBeInTheDocument();
  });
  it("shows empty states for approved trainers", async () => {
    routeFetch(fetchMock, { "/trainer/me": trainer(), "/training-bookings": [] });
    render(<TrainerDashboard />);
    expect(await screen.findByText("No pending requests.")).toBeInTheDocument();
    expect(screen.getByText("Nothing in progress.")).toBeInTheDocument();
    expect(screen.getByText("No past requests.")).toBeInTheDocument();
    expect(screen.queryByText(/awaiting admin approval/)).not.toBeInTheDocument();
  });
  it("counts requests by stage", async () => {
    routeFetch(fetchMock, { "/trainer/me": trainer(), "/training-bookings": [training({ id: "1" }), training({ id: "2", status: "confirmed" }), training({ id: "3", status: "completed", paid: true }), training({ id: "4", status: "completed" })] });
    render(<TrainerDashboard />);
    await screen.findByText("Pending requests");
    expect([stat("Pending requests"), stat("Active"), stat("Completed"), stat("Unpaid")]).toEqual(["1", "1", "2", "2"]);
  });
  it("shows the request details with the owner's notes", async () => {
    routeFetch(fetchMock, { "/trainer/me": trainer(), "/training-bookings": [training({ notes: "Pulls on the lead" })] });
    render(<TrainerDashboard />);
    expect(await screen.findByText(/Pulls on the lead/)).toBeInTheDocument();
    expect(screen.getByText(/Obedience · 4 × At centre from 10 Nov · LKR 18,000/)).toBeInTheDocument();
  });
  it("confirms a request", async () => {
    routeFetch(fetchMock, { "/trainer/me": trainer(), "/training-bookings": [training()], "PATCH /training-bookings/tb1/confirm": {} });
    render(<TrainerDashboard />);
    await userEvent.click(await screen.findByRole("button", { name: "Confirm" }));
    expect(calls(fetchMock)).toContain("PATCH /training-bookings/tb1/confirm");
  });
  it("declines a request", async () => {
    routeFetch(fetchMock, { "/trainer/me": trainer(), "/training-bookings": [training()], "PATCH /training-bookings/tb1/decline": {} });
    render(<TrainerDashboard />);
    await userEvent.click(await screen.findByRole("button", { name: "Decline" }));
    expect(calls(fetchMock)).toContain("PATCH /training-bookings/tb1/decline");
  });
  it("shows owner contact details for active training and completes it", async () => {
    routeFetch(fetchMock, { "/trainer/me": trainer(), "/training-bookings": [training({ status: "confirmed" })], "PATCH /training-bookings/tb1/complete": {} });
    render(<TrainerDashboard />);
    expect(await screen.findByText(/o@x.com · 0771234567/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Mark completed" }));
    expect(calls(fetchMock)).toContain("PATCH /training-bookings/tb1/complete");
  });
  it("marks an active booking as paid", async () => {
    routeFetch(fetchMock, { "/trainer/me": trainer(), "/training-bookings": [training({ status: "confirmed" })], "POST /training-bookings/tb1/payment": {} });
    render(<TrainerDashboard />);
    await userEvent.click(await screen.findByRole("button", { name: "Mark as paid" }));
    expect(JSON.parse(fetchMock.mock.calls.find((c) => c[0].endsWith("/payment"))![1].body)).toEqual({ paid: true });
  });
  it("lets the trainer record payment on completed requests in the history", async () => {
    routeFetch(fetchMock, { "/trainer/me": trainer(), "/training-bookings": [training({ status: "completed", paid: true }), training({ id: "x", status: "declined" })], "POST /training-bookings/tb1/payment": {} });
    render(<TrainerDashboard />);
    await userEvent.click(await screen.findByRole("button", { name: "Mark unpaid" }));
    expect(JSON.parse(fetchMock.mock.calls.find((c) => c[0].endsWith("/payment"))![1].body)).toEqual({ paid: false });
    expect(screen.getByText("Declined")).toBeInTheDocument();
  });
  it("shows action errors", async () => {
    routeFetch(fetchMock, { "/trainer/me": trainer(), "/training-bookings": [training()], "PATCH /training-bookings/tb1/confirm": fail(409, "Cannot confirm a request that is cancelled") });
    render(<TrainerDashboard />);
    await userEvent.click(await screen.findByRole("button", { name: "Confirm" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Cannot confirm");
  });
});
