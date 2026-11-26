import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HolidaysEditor from "./HolidaysEditor";

describe("HolidaysEditor", () => {
  it("lists holidays", () => {
    render(<HolidaysEditor value={[{ date: "2026-12-25", label: "Christmas" }]} onChange={() => {}} />);
    expect(screen.getByLabelText("Holiday 1 date")).toHaveValue("2026-12-25");
    expect(screen.getByLabelText("Holiday 1 name")).toHaveValue("Christmas");
  });
  it("adds an empty holiday row", async () => {
    const onChange = vi.fn();
    render(<HolidaysEditor value={[]} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "+ Add holiday" }));
    expect(onChange).toHaveBeenCalledWith([{ date: "", label: "" }]);
  });
  it("edits the date and the name of one row only", () => {
    const onChange = vi.fn();
    const value = [{ date: "2026-12-25", label: "A" }, { date: "2027-01-01", label: "B" }];
    render(<HolidaysEditor value={value} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Holiday 2 date"), { target: { value: "2027-01-02" } });
    expect(onChange).toHaveBeenLastCalledWith([value[0], { date: "2027-01-02", label: "B" }]);
    fireEvent.change(screen.getByLabelText("Holiday 1 name"), { target: { value: "Xmas" } });
    expect(onChange).toHaveBeenLastCalledWith([{ date: "2026-12-25", label: "Xmas" }, value[1]]);
  });
  it("removes a row", async () => {
    const onChange = vi.fn();
    render(<HolidaysEditor value={[{ date: "2026-12-25", label: "A" }, { date: "2027-01-01", label: "B" }]} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Remove holiday 1" }));
    expect(onChange).toHaveBeenCalledWith([{ date: "2027-01-01", label: "B" }]);
  });
});
