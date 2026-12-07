import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Tabs from "./Tabs";

const items = [{ key: "a", label: "All", count: 3 }, { key: "b", label: "Open" }];

describe("Tabs", () => {
  it("marks the selected tab and shows counts", () => {
    render(<Tabs label="Filter" items={items} value="a" onChange={() => {}} />);
    expect(screen.getByRole("tablist", { name: "Filter" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /All/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Open" })).toHaveAttribute("aria-selected", "false");
    expect(screen.getByText("3")).toBeInTheDocument();
  });
  it("reports the clicked tab", async () => {
    const onChange = vi.fn();
    render(<Tabs label="Filter" items={items} value="a" onChange={onChange} />);
    await userEvent.click(screen.getByRole("tab", { name: "Open" }));
    expect(onChange).toHaveBeenCalledWith("b");
  });
});
