import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { booking, calls, fail, routeFetch } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import CareLogPage from "./page";

beforeEach(() => { setup(); vi.stubGlobal("crypto", { randomUUID: () => "uuid-1" }); }); afterEach(teardown);
const live = booking({ id: "b1", status: "checked_in" });
const log = { id: "l1", type: "Feeding", text: "Ate all", photoUrl: null, occurredAt: "2026-11-03T08:05:00" };

describe("Provider care log", () => {
  it("explains when nothing is checked in", async () => {
    routeFetch(fetchMock, { "/bookings?status=checked_in": [] });
    render(<CareLogPage />);
    expect(await screen.findByText(/No pets are checked in/)).toBeInTheDocument();
  });
  it("shows existing updates and scheduled tasks for the checked-in pet", async () => {
    routeFetch(fetchMock, {
      "/bookings?status=checked_in": [live], "/bookings/b1/logs": [log],
      "/bookings/b1/tasks": [{ id: "t", type: "Medication", title: "Joint supplement", dueAt: "2026-11-03T18:00:00", status: "missed" }],
    });
    render(<CareLogPage />);
    expect(await screen.findByText("Ate all")).toBeInTheDocument();
    expect(screen.getByText("Joint supplement")).toBeInTheDocument();
    expect(screen.getByText(/missed · 18:00/)).toBeInTheDocument();
    expect(screen.getByText(/Logging for Bruno/)).toBeInTheDocument();
  });
  it("saves a log with type, text and a client id", async () => {
    routeFetch(fetchMock, { "/bookings?status=checked_in": [live], "/bookings/b1/logs": [], "/bookings/b1/tasks": [], "POST /bookings/b1/logs": { id: "n" } });
    render(<CareLogPage />);
    await userEvent.click(await screen.findByRole("button", { name: /Walk/ }));
    await userEvent.type(screen.getByPlaceholderText(/Add details/), "35 min walk");
    await userEvent.click(screen.getByRole("button", { name: /Save & notify owner/ }));
    await screen.findByText("Nothing logged yet.");
    const body = JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "POST")![1].body);
    expect(body).toMatchObject({ type: "Walk", text: "35 min walk", clientId: "uuid-1" });
    expect(calls(fetchMock).filter((c) => c === "GET /bookings/b1/logs").length).toBeGreaterThan(1);
  });
  it("uploads the photo and attaches its URL", async () => {
    routeFetch(fetchMock, { "/bookings?status=checked_in": [live], "/bookings/b1/logs": [], "/bookings/b1/tasks": [], "POST /uploads": { url: "/uploads/p.jpg" }, "POST /bookings/b1/logs": {} });
    render(<CareLogPage />);
    await screen.findByRole("button", { name: /Walk/ });
    await userEvent.upload(screen.getByLabelText(/Add photo/), new File(["x"], "p.jpg", { type: "image/jpeg" }));
    expect(screen.getByText(/Photo attached/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Save & notify owner/ }));
    await screen.findByText("Nothing logged yet.");
    const post = fetchMock.mock.calls.find((c) => c[0].endsWith("/bookings/b1/logs") && c[1]?.method === "POST")!;
    expect(JSON.parse(post[1].body).photoUrl).toBe("/uploads/p.jpg");
  });
  it("shows save errors", async () => {
    routeFetch(fetchMock, { "/bookings?status=checked_in": [live], "/bookings/b1/logs": [], "/bookings/b1/tasks": [], "POST /bookings/b1/logs": fail(409, "Care logs can only be added while the pet is checked in") });
    render(<CareLogPage />);
    await userEvent.click(await screen.findByRole("button", { name: /Save & notify owner/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("only be added while");
  });
  it("lets the provider switch between checked-in pets", async () => {
    const second = booking({ id: "b2", status: "checked_in", pet: { name: "Luna", emoji: "🐈" } });
    routeFetch(fetchMock, { "/bookings?status=checked_in": [live, second], "/bookings/b1/logs": [], "/bookings/b1/tasks": [], "/bookings/b2/logs": [], "/bookings/b2/tasks": [] });
    render(<CareLogPage />);
    await userEvent.selectOptions(await screen.findByLabelText("Booking"), "b2");
    expect(await screen.findByText(/Logging for Luna/)).toBeInTheDocument();
  });
});
