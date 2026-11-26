import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { fail, routeFetch, trainer } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import TrainerProfile from "./page";

beforeEach(setup); afterEach(teardown);
const putBody = () => JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "PUT")![1].body);

describe("Trainer profile", () => {
  it("fills the form from the current profile", async () => {
    routeFetch(fetchMock, { "/trainer/me": trainer() });
    render(<TrainerProfile />);
    expect(await screen.findByLabelText("Name")).toHaveValue("Pawfect Academy");
    expect(screen.getByLabelText("Type")).toHaveValue("company");
    expect(screen.getByLabelText(/Price per session/)).toHaveValue(4500);
    expect(screen.getByRole("checkbox", { name: "Obedience" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Agility" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Online" })).toBeChecked();
  });
  it("saves edits with parsed lists, checkboxes and numbers", async () => {
    routeFetch(fetchMock, { "/trainer/me": trainer(), "PUT /trainer/me": {} });
    render(<TrainerProfile />);
    await userEvent.click(await screen.findByRole("checkbox", { name: "Agility" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Obedience" }));
    const price = screen.getByLabelText(/Price per session/);
    await userEvent.clear(price); await userEvent.type(price, "5000");
    const langs = screen.getByLabelText(/Languages/);
    await userEvent.clear(langs); await userEvent.type(langs, "English, Tamil ,");
    await userEvent.click(screen.getByRole("button", { name: "Save profile" }));
    expect(await screen.findByText("Saved ✓")).toBeInTheDocument();
    expect(putBody()).toMatchObject({ pricePerSession: 5000, languages: ["English", "Tamil"], specialties: ["Puppy training", "Agility"], modes: ["At centre", "Online"], species: ["Dogs"], experienceYears: 12, kind: "company" });
  });
  it("shows save errors", async () => {
    routeFetch(fetchMock, { "/trainer/me": trainer(), "PUT /trainer/me": fail(400, "pricePerSession must not be less than 0") });
    render(<TrainerProfile />);
    await userEvent.click(await screen.findByRole("button", { name: "Save profile" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("must not be less than 0");
  });

  describe("shared listing details", () => {
    it("loads address, phones and hours from the profile", async () => {
      routeFetch(fetchMock, { "/trainer/me": trainer({ phones: ["+94 11 258 7711"], openingHours: { mon: { open: "08:00", close: "19:00" } } }) });
      render(<TrainerProfile />);
      expect(await screen.findByLabelText("Address")).toHaveValue("42 Havelock Rd");
      expect(screen.getByLabelText(/Contact numbers/)).toHaveValue("+94 11 258 7711");
      expect(screen.getByLabelText("Monday opens")).toHaveValue("08:00");
    });
    it("saves the details together with the profile", async () => {
      routeFetch(fetchMock, { "/trainer/me": trainer(), "PUT /trainer/me": {} });
      render(<TrainerProfile />);
      const phones = await screen.findByLabelText(/Contact numbers/);
      await userEvent.type(phones, "0771234567");
      await userEvent.click(screen.getByRole("checkbox", { name: /Appointment required/ }));
      await userEvent.click(screen.getByRole("button", { name: "Save profile" }));
      expect(await screen.findByText("Saved ✓")).toBeInTheDocument();
      expect(putBody()).toMatchObject({ address: "42 Havelock Rd", phones: ["0771234567"], appointmentRequired: true, photos: [] });
    });
    it("refuses to save invalid opening hours", async () => {
      routeFetch(fetchMock, { "/trainer/me": trainer({ openingHours: { mon: { open: "17:00", close: "09:00" } } }), "PUT /trainer/me": {} });
      render(<TrainerProfile />);
      await userEvent.click(await screen.findByRole("button", { name: "Save profile" }));
      expect((await screen.findAllByRole("alert")).some((a) => /Fix the opening hours/.test(a.textContent!))).toBe(true);
      expect(fetchMock.mock.calls.some((c) => c[1]?.method === "PUT")).toBe(false);
    });
  });
});
