import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Modal from "./Modal";

describe("Modal", () => {
  it("renders nothing while closed", () => {
    render(<Modal open={false} onClose={() => {}} title="Hi">body</Modal>);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("shows a labelled dialog and focuses it", () => {
    render(<Modal open onClose={() => {}} title="Confirm">body</Modal>);
    const d = screen.getByRole("dialog", { name: "Confirm" });
    expect(d).toHaveAttribute("aria-modal", "true");
    expect(d).toHaveFocus();
    expect(screen.getByText("body")).toBeInTheDocument();
  });
  it("closes on Escape, the close button and the backdrop", async () => {
    const onClose = vi.fn();
    render(<Modal open onClose={onClose} title="T">x</Modal>);
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await userEvent.click(screen.getByTestId("modal-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(3);
  });
  it("ignores other keys and returns focus on close", async () => {
    const onClose = vi.fn();
    const { rerender } = render(<><button>opener</button><Modal open={false} onClose={onClose} title="T">x</Modal></>);
    screen.getByRole("button", { name: "opener" }).focus();
    rerender(<><button>opener</button><Modal open onClose={onClose} title="T">x</Modal></>);
    await userEvent.keyboard("a");
    expect(onClose).not.toHaveBeenCalled();
    rerender(<><button>opener</button><Modal open={false} onClose={onClose} title="T">x</Modal></>);
    expect(screen.getByRole("button", { name: "opener" })).toHaveFocus();
  });
});
