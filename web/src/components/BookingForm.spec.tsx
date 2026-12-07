import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authState, calls, fail, pet, provider, routeFetch } from "@/test/helpers";
import { auth, fetchMock, setup, teardown } from "@/test/page";
import BookingForm from "./BookingForm";
import { ToastProvider } from "./Toast";

vi.mock("@/lib/auth", () => ({ useAuth: () => auth.current }));
beforeEach(setup); afterEach(teardown);
const p = provider() as any;

async function fillForm() {
  await screen.findByRole("option", { name: /Bruno/ });
  await userEvent.type(screen.getByLabelText("From", { exact: true }), "2026-12-01");
  await userEvent.type(screen.getByLabelText("To", { exact: true }), "2026-12-04");
  await userEvent.click(screen.getByLabelText(/accept the Terms/));
}

describe("BookingForm", () => {
  it("asks anonymous visitors to log in", () => {
    auth.current = authState(null);
    render(<BookingForm p={p} />);
    expect(screen.getByRole("link", { name: "Log in or register" })).toHaveAttribute("href", "/login");
  });
  it("tells guests they cannot book", () => {
    auth.current = authState("guest");
    render(<BookingForm p={p} />);
    expect(screen.getByText(/Guests can browse but not book/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Create an owner account" })).toHaveAttribute("href", "/register?role=owner");
  });
  it("tells providers to use an owner account", () => {
    auth.current = authState("provider");
    render(<BookingForm p={p} />);
    expect(screen.getByText(/Sign in as a pet owner/)).toBeInTheDocument();
  });
  it("prompts owners without pets to add one and disables submit", async () => {
    routeFetch(fetchMock, { "/pets": [] });
    render(<BookingForm p={p} />);
    expect(await screen.findByText(/Add a pet first/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send request" })).toBeDisabled();
  });
  it("needs consent before submitting", async () => {
    routeFetch(fetchMock, { "/pets": [pet()] });
    render(<BookingForm p={p} />);
    await screen.findByRole("option", { name: /Bruno/ });
    expect(screen.getByRole("button", { name: "Send request" })).toBeDisabled();
  });
  it("shows an estimated total from the dates", async () => {
    routeFetch(fetchMock, { "/pets": [pet()] });
    render(<BookingForm p={p} />);
    await fillForm();
    expect(screen.getByText("LKR 10,500")).toBeInTheDocument();
  });
  it("submits the booking and shows confirmation", async () => {
    routeFetch(fetchMock, { "/pets": [pet()], "POST /bookings": { id: "b1" } });
    render(<BookingForm p={p} />);
    await fillForm();
    await userEvent.click(screen.getByRole("button", { name: "Send request" }));
    expect(await screen.findByText("Request sent!")).toBeInTheDocument();
    const body = JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "POST")![1].body);
    expect(body).toMatchObject({ providerId: "p1", petId: "pet1", service: "Overnight boarding", from: "2026-12-01", to: "2026-12-04", consent: true });
    expect(calls(fetchMock)).toContain("POST /bookings");
  });
  it("shows API errors such as no availability", async () => {
    routeFetch(fetchMock, { "/pets": [pet()], "POST /bookings": fail(409, "No availability on 2026-12-02") });
    render(<BookingForm p={p} />);
    await fillForm();
    await userEvent.click(screen.getByRole("button", { name: "Send request" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No availability");
    await waitFor(() => expect(screen.queryByText("Request sent!")).not.toBeInTheDocument());
  });
});

describe("BookingForm validation, progress and toast", () => {
  it("shows progress as the form fills in", async () => {
    auth.current = authState("owner");
    routeFetch(fetchMock, { "/pets": [pet()] });
    render(<BookingForm p={p} />);
    await fillForm();
    const steps = screen.getByRole("list", { name: "Booking progress" });
    expect(steps.querySelectorAll("li svg")).toHaveLength(3);
  });
  it("blocks an end date before the start date", async () => {
    auth.current = authState("owner");
    routeFetch(fetchMock, { "/pets": [pet()] });
    render(<BookingForm p={p} />);
    await screen.findByRole("option", { name: /Bruno/ });
    await userEvent.type(screen.getByLabelText("From", { exact: true }), "2026-12-05");
    await userEvent.type(screen.getByLabelText("To", { exact: true }), "2026-12-01");
    await userEvent.click(screen.getByLabelText(/accept the Terms/));
    expect(screen.getByRole("alert")).toHaveTextContent(/end date can't be before/);
    expect(screen.getByRole("button", { name: "Send request" })).toBeDisabled();
    expect(screen.queryByText(/Estimated total/)).not.toBeInTheDocument();
  });
  it("confirms a sent request with a toast", async () => {
    auth.current = authState("owner");
    routeFetch(fetchMock, { "/pets": [pet()], "POST /bookings": { id: "b1" } });
    render(<ToastProvider><BookingForm p={p} /></ToastProvider>);
    await fillForm();
    await userEvent.click(screen.getByRole("button", { name: "Send request" }));
    expect(await screen.findByText("Booking request sent")).toBeInTheDocument();
  });
});
