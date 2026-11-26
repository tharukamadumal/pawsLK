import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { booking } from "@/test/helpers";
import BookingPicker from "./BookingPicker";

describe("BookingPicker", () => {
  const list = [booking({ id: "b1" }), booking({ id: "b2", pet: { name: "Luna" } })] as any[];
  it("lists bookings with the counterparty name", () => {
    render(<BookingPicker bookings={list} value="b1" onChange={() => {}} who="owner" />);
    expect(screen.getByRole("option", { name: /Bruno · Happy Tails · 02 Nov – 05 Nov \(Requested\)/ })).toBeInTheDocument();
  });
  it("shows the owner name for providers", () => {
    render(<BookingPicker bookings={list} value="b1" onChange={() => {}} who="provider" />);
    expect(screen.getAllByRole("option")[0]).toHaveTextContent("Olive Owner");
  });
  it("reports the selected booking", async () => {
    const onChange = vi.fn();
    render(<BookingPicker bookings={list} value="b1" onChange={onChange} who="owner" />);
    await userEvent.selectOptions(screen.getByLabelText("Booking"), "b2");
    expect(onChange).toHaveBeenCalledWith("b2");
  });
});
