import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HoursEditor from "./HoursEditor";

describe("HoursEditor", () => {
  it("shows open days with times and closed days as Closed", () => {
    render(<HoursEditor value={{ mon: { open: "09:00", close: "17:00" } }} onChange={() => {}} />);
    expect(screen.getByLabelText("Monday opens")).toHaveValue("09:00");
    expect(screen.getByLabelText("Monday closes")).toHaveValue("17:00");
    expect(screen.getByLabelText("Monday open")).toBeChecked();
    expect(screen.getByLabelText("Tuesday open")).not.toBeChecked();
    expect(screen.getAllByText("Closed")).toHaveLength(6);
  });
  it("opens a day with default hours", async () => {
    const onChange = vi.fn();
    render(<HoursEditor value={{}} onChange={onChange} />);
    await userEvent.click(screen.getByLabelText("Saturday open"));
    expect(onChange).toHaveBeenCalledWith({ sat: { open: "09:00", close: "17:00" } });
  });
  it("closes a day", async () => {
    const onChange = vi.fn();
    render(<HoursEditor value={{ mon: { open: "09:00", close: "17:00" } }} onChange={onChange} />);
    await userEvent.click(screen.getByLabelText("Monday open"));
    expect(onChange).toHaveBeenCalledWith({ mon: null });
  });
  it("changes opening and closing times", () => {
    const onChange = vi.fn();
    render(<HoursEditor value={{ mon: { open: "09:00", close: "17:00" } }} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Monday opens"), { target: { value: "08:30" } });
    expect(onChange).toHaveBeenLastCalledWith({ mon: { open: "08:30", close: "17:00" } });
    fireEvent.change(screen.getByLabelText("Monday closes"), { target: { value: "18:00" } });
    expect(onChange).toHaveBeenLastCalledWith({ mon: { open: "09:00", close: "18:00" } });
  });
  it("warns when closing is not after opening", () => {
    render(<HoursEditor value={{ mon: { open: "17:00", close: "09:00" } }} onChange={() => {}} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Closing time must be after opening time");
  });
  it("shows no warning for valid hours", () => {
    render(<HoursEditor value={{ mon: { open: "09:00", close: "17:00" } }} onChange={() => {}} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
