import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { nav } from "@/test/setup";
import GuestButton from "./GuestButton";

const state = vi.hoisted(() => ({ guest: vi.fn() }));
vi.mock("@/lib/auth", async (orig) => ({ ...(await orig<typeof import("@/lib/auth")>()), useAuth: () => ({ guest: state.guest }) }));

describe("GuestButton", () => {
  it("starts a guest session and opens the demo dashboard", async () => {
    state.guest.mockResolvedValue({ role: "guest" });
    render(<GuestButton />);
    await userEvent.click(screen.getByRole("button", { name: /View as Guest/ }));
    expect(nav.push).toHaveBeenCalledWith("/owner");
  });
  it("reports a failure and lets the visitor retry", async () => {
    state.guest.mockRejectedValue(new Error("API down"));
    render(<GuestButton />);
    await userEvent.click(screen.getByRole("button", { name: /View as Guest/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("API down");
    expect(screen.getByRole("button", { name: /View as Guest/ })).toBeEnabled();
    expect(nav.push).not.toHaveBeenCalled();
  });
});
