import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authState, calls, fail, routeFetch } from "@/test/helpers";
import { auth, fetchMock, setup, teardown } from "@/test/page";
import Chat from "./Chat";

vi.mock("@/lib/auth", () => ({ useAuth: () => auth.current }));
beforeEach(setup); afterEach(teardown);
const msg = (id: string, senderId: string, text: string) => ({ id, senderId, text, createdAt: "2026-11-02T10:12:00" });

describe("Chat", () => {
  it("shows an empty state", async () => {
    routeFetch(fetchMock, { "/bookings/b1/messages": [] });
    render(<Chat bookingId="b1" myId="u1" />);
    expect(await screen.findByText("No messages yet.")).toBeInTheDocument();
  });
  it("renders messages with time and styles mine differently", async () => {
    routeFetch(fetchMock, { "/bookings/b1/messages": [msg("1", "u1", "Hello"), msg("2", "u2", "Hi there")] });
    render(<Chat bookingId="b1" myId="u1" />);
    expect(await screen.findByText("Hi there")).toBeInTheDocument();
    expect(screen.getByText(/Hello/).closest("div")!.className).toContain("bg-brand-600");
    expect(screen.getByText(/Hi there/).closest("div")!.className).toContain("bg-gray-100");
    expect(screen.getAllByText("10:12")).toHaveLength(2);
  });
  it("sends a message and reloads", async () => {
    routeFetch(fetchMock, { "/bookings/b1/messages": [], "POST /bookings/b1/messages": { id: "9" } });
    render(<Chat bookingId="b1" myId="u1" />);
    await screen.findByText("No messages yet.");
    await userEvent.type(screen.getByPlaceholderText("Type a message…"), "  Thanks!  ");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "POST")![1].body)).toEqual({ text: "Thanks!" });
    expect(await screen.findByPlaceholderText("Type a message…")).toHaveValue("");
    expect(calls(fetchMock).filter((c) => c === "GET /bookings/b1/messages").length).toBeGreaterThan(1);
  });
  it("ignores blank messages", async () => {
    routeFetch(fetchMock, { "/bookings/b1/messages": [] });
    render(<Chat bookingId="b1" myId="u1" />);
    await screen.findByText("No messages yet.");
    await userEvent.type(screen.getByPlaceholderText("Type a message…"), "   ");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(calls(fetchMock).some((c) => c.startsWith("POST"))).toBe(false);
  });
  it("shows send errors", async () => {
    routeFetch(fetchMock, { "/bookings/b1/messages": [], "POST /bookings/b1/messages": fail(403, "Forbidden") });
    render(<Chat bookingId="b1" myId="u1" />);
    await screen.findByText("No messages yet.");
    await userEvent.type(screen.getByPlaceholderText("Type a message…"), "x");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByText("Forbidden")).toBeInTheDocument();
  });
  it("is disabled for guests", async () => {
    auth.current = authState("guest");
    routeFetch(fetchMock, { "/bookings/b1/messages": [] });
    render(<Chat bookingId="b1" myId="u1" />);
    expect(await screen.findByPlaceholderText("Guests can't send messages")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  });
});
