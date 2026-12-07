import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { calls, fail, routeFetch } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import NotificationBell from "./NotificationBell";

beforeEach(setup); afterEach(teardown);
const n = (id: string, over = {}) => ({ id, type: "x", title: `Title ${id}`, body: "Body", readAt: null, createdAt: "2026-12-01T10:00:00Z", ...over });

describe("NotificationBell", () => {
  it("shows the unread count in the label", async () => {
    routeFetch(fetchMock, { "/notifications?unread=true": [n("1"), n("2")] });
    render(<NotificationBell />);
    expect(await screen.findByRole("button", { name: "Notifications, 2 unread" })).toBeInTheDocument();
  });
  it("caps big counts at 9+", async () => {
    routeFetch(fetchMock, { "/notifications?unread=true": Array.from({ length: 12 }, (_, i) => n(String(i))) });
    render(<NotificationBell />);
    expect(await screen.findByText("9+")).toBeInTheDocument();
  });
  it("loads the list only when opened and shows read/unread items", async () => {
    routeFetch(fetchMock, { "/notifications?unread=true": [n("1")], "/notifications": [n("1"), n("2", { readAt: "2026-12-01T11:00:00Z", body: "" })] });
    render(<NotificationBell />);
    await screen.findByRole("button", { name: /1 unread/ });
    expect(calls(fetchMock)).not.toContain("GET /notifications");
    await userEvent.click(screen.getByRole("button", { name: /Notifications/ }));
    expect(await screen.findByText("Title 2")).toBeInTheDocument();
    expect(screen.getByText("Title 1")).toBeInTheDocument();
  });
  it("marks everything read", async () => {
    routeFetch(fetchMock, { "/notifications?unread=true": [n("1")], "/notifications": [n("1")], "POST /notifications/read-all": {} });
    render(<NotificationBell />);
    await userEvent.click(await screen.findByRole("button", { name: /1 unread/ }));
    await userEvent.click(await screen.findByRole("button", { name: "Mark all read" }));
    expect(calls(fetchMock)).toContain("POST /notifications/read-all");
  });
  it("still refreshes if marking read fails", async () => {
    routeFetch(fetchMock, { "/notifications?unread=true": [n("1")], "/notifications": [n("1")], "POST /notifications/read-all": fail(500, "no") });
    render(<NotificationBell />);
    await userEvent.click(await screen.findByRole("button", { name: /1 unread/ }));
    await userEvent.click(await screen.findByRole("button", { name: "Mark all read" }));
    expect(calls(fetchMock).filter((c) => c === "GET /notifications?unread=true").length).toBeGreaterThan(1);
  });
  it("says when there is nothing new, and closes again", async () => {
    routeFetch(fetchMock, { "/notifications?unread=true": [], "/notifications": [] });
    render(<NotificationBell />);
    const bell = screen.getByRole("button", { name: "Notifications" });
    await userEvent.click(bell);
    expect(await screen.findByText(/all caught up/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Mark all read" })).not.toBeInTheDocument();
    await userEvent.click(bell);
    expect(screen.queryByRole("region", { name: "Notifications" })).not.toBeInTheDocument();
  });
  it("shows a loading line until the list arrives", async () => {
    fetchMock.mockImplementation((url: string) => url.endsWith("unread=true") ? Promise.resolve({ ok: true, status: 200, text: async () => "[]" }) : new Promise(() => {}));
    render(<NotificationBell />);
    await userEvent.click(screen.getByRole("button", { name: "Notifications" }));
    expect(screen.getByText("Loading…")).toBeInTheDocument();
  });
});
