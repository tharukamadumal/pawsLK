import { render, screen } from "@testing-library/react";
import { booking } from "@/test/helpers";
import PetStatus from "./PetStatus";

const log = { id: "l1", type: "Walk" as const, text: "35 min walk", photoUrl: null, occurredAt: "2026-11-02T09:30:00" };

describe("PetStatus", () => {
  it("highlights a live stay with the latest update and a live-updates link", () => {
    render(<PetStatus b={booking({ status: "checked_in" }) as never} latest={log} href="/owner/bookings/b1" />);
    expect(screen.getByText("LIVE")).toBeInTheDocument();
    expect(screen.getByText("35 min walk")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View live updates" })).toHaveAttribute("href", "/owner/bookings/b1");
    expect(screen.getByText("In care").closest("li")).toHaveAttribute("aria-current", "step");
  });
  it("says so when a live stay has no updates yet", () => {
    render(<PetStatus b={booking({ status: "checked_in" }) as never} />);
    expect(screen.getByText("No updates yet today.")).toBeInTheDocument();
  });
  it("shows a non-live booking at its stage without the live banner", () => {
    render(<PetStatus b={booking({ status: "confirmed" }) as never} href="/owner/bookings/b1" />);
    expect(screen.queryByText("LIVE")).not.toBeInTheDocument();
    expect(screen.getByText("Confirmed").closest("li")).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("link", { name: "Track" })).toBeInTheDocument();
  });
  it("omits the stepper for declined or cancelled bookings", () => {
    render(<PetStatus b={booking({ status: "cancelled" }) as never} />);
    expect(screen.queryByLabelText("Pet status")).not.toBeInTheDocument();
  });
});
