import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { place } from "@/test/helpers";
import PlaceForm from "./PlaceForm";

describe("PlaceForm", () => {
  it("starts blank for new listings", () => {
    render(<PlaceForm onSave={async () => {}} />);
    expect(screen.getByLabelText("Name")).toHaveValue("");
    expect(screen.getByLabelText("Type")).toHaveValue("clinic");
  });
  it("loads an existing listing", () => {
    render(<PlaceForm initial={place({ kind: "shop", offerings: ["Dog food", "Toys"] }) as any} onSave={async () => {}} />);
    expect(screen.getByLabelText("Name")).toHaveValue("City Vet");
    expect(screen.getByLabelText("Type")).toHaveValue("shop");
    expect(screen.getByLabelText(/Items sold/)).toHaveValue("Dog food, Toys");
    expect(screen.getByLabelText("Address")).toHaveValue("12 Main St, Colombo");
  });
  it("labels the list as services for clinics", () => {
    render(<PlaceForm onSave={async () => {}} />);
    expect(screen.getByLabelText(/Services \(comma separated\)/)).toBeInTheDocument();
  });
  it("can lock the type", () => {
    render(<PlaceForm lockKind onSave={async () => {}} />);
    expect(screen.getByLabelText("Type")).toBeDisabled();
  });
  it("saves the combined basic and shared details", async () => {
    const onSave = vi.fn(async (_body: Record<string, unknown>) => {});
    render(<PlaceForm initial={place() as any} onSave={onSave} />);
    await userEvent.clear(screen.getByLabelText("Name")); await userEvent.type(screen.getByLabelText("Name"), "Metro Vet");
    await userEvent.clear(screen.getByLabelText(/Services/)); await userEvent.type(screen.getByLabelText(/Services/), "Surgery, X-ray ,");
    await userEvent.click(screen.getByRole("button", { name: "Save listing" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Saved ✓");
    expect(onSave.mock.calls[0][0]).toMatchObject({
      name: "Metro Vet", kind: "clinic", offerings: ["Surgery", "X-ray"], emoji: "🏥", address: "12 Main St, Colombo", phones: ["+94 11 234 5678"],
      lat: 6.9271, lng: 79.8612, openingHours: { mon: { open: "09:00", close: "17:00" } }, appointmentRequired: false,
    });
  });
  it("uses the shop icon for shops", async () => {
    const onSave = vi.fn(async (_body: Record<string, unknown>) => {});
    render(<PlaceForm onSave={onSave} />);
    await userEvent.type(screen.getByLabelText("Name"), "Pet Pantry");
    await userEvent.selectOptions(screen.getByLabelText("Type"), "shop");
    await userEvent.click(screen.getByRole("button", { name: "Save listing" }));
    await screen.findByRole("status");
    expect(onSave.mock.calls[0][0]).toMatchObject({ kind: "shop", emoji: "🛍️" });
  });
  it("blocks saving with invalid opening hours", async () => {
    const onSave = vi.fn(async (_body: Record<string, unknown>) => {});
    render(<PlaceForm initial={place({ openingHours: { mon: { open: "17:00", close: "09:00" } } }) as any} onSave={onSave} />);
    await userEvent.click(screen.getByRole("button", { name: "Save listing" }));
    expect((await screen.findAllByRole("alert")).some((a) => /Fix the opening hours/.test(a.textContent!))).toBe(true);
    expect(onSave).not.toHaveBeenCalled();
  });
  it("shows server errors", async () => {
    render(<PlaceForm initial={place() as any} onSave={async () => { throw new Error("A listing can have at most 6 photos"); }} />);
    await userEvent.click(screen.getByRole("button", { name: "Save listing" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("at most 6 photos");
  });
  it("uses a custom submit label", () => {
    render(<PlaceForm submitLabel="Publish listing" onSave={async () => {}} />);
    expect(screen.getByRole("button", { name: "Publish listing" })).toBeInTheDocument();
    fireEvent.submit(screen.getByRole("button", { name: "Publish listing" }).closest("form")!);
  });
});
