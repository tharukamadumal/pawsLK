import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider, useToast } from "./Toast";

function Trigger() {
  const toast = useToast();
  return <><button onClick={() => toast("Saved")}>ok</button><button onClick={() => toast("Failed", "error")}>bad</button></>;
}

describe("Toast", () => {
  it("shows success and error toasts, then clears them", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<ToastProvider durationMs={1000}><Trigger /></ToastProvider>);
    await userEvent.click(screen.getByRole("button", { name: "ok" }));
    await userEvent.click(screen.getByRole("button", { name: "bad" }));
    expect(screen.getAllByRole("status").map((n) => n.textContent)).toEqual(["Saved", "Failed"]);
    act(() => { vi.advanceTimersByTime(1100); });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    vi.useRealTimers();
  });
  it("is a no-op without a provider", async () => {
    render(<Trigger />);
    await userEvent.click(screen.getByRole("button", { name: "ok" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
