import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authState } from "@/test/helpers";
import { nav } from "@/test/setup";
import Register from "./page";

const state = vi.hoisted(() => ({ auth: null as any }));
vi.mock("@/lib/auth", async (orig) => ({ ...(await orig<typeof import("@/lib/auth")>()), useAuth: () => state.auth }));
beforeEach(() => { state.auth = authState(null); });

const fillCommon = async (pw = "secret1234", confirm = pw) => {
  await userEvent.type(screen.getByLabelText("Full name"), "Nadee Perera");
  await userEvent.type(screen.getByLabelText("Email"), "n@x.com");
  await userEvent.type(screen.getByLabelText("Password (min 8 characters)"), pw);
  await userEvent.type(screen.getByLabelText("Confirm password"), confirm);
  await userEvent.click(screen.getByLabelText(/accept the Terms/));
};

describe("Register page", () => {
  it("defaults to the owner form without provider fields", () => {
    render(<Register />);
    expect(screen.queryByLabelText("Business name")).not.toBeInTheDocument();
  });
  it("opens the provider form from ?role=provider", () => {
    nav.search = new URLSearchParams("role=provider");
    render(<Register />);
    expect(screen.getByLabelText("Business name")).toBeInTheDocument();
    expect(screen.getByLabelText("Verification documents")).toBeInTheDocument();
  });
  it("registers an owner and goes to /owner", async () => {
    state.auth.register.mockResolvedValue({ role: "owner" });
    render(<Register />);
    await fillCommon();
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(state.auth.register).toHaveBeenCalledWith(expect.objectContaining({ role: "owner", name: "Nadee Perera", email: "n@x.com", password: "secret1234", acceptTos: true }));
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/owner"));
  });
  it("registers a provider with business details", async () => {
    nav.search = new URLSearchParams("role=provider");
    state.auth.register.mockResolvedValue({ role: "provider" });
    render(<Register />);
    await fillCommon();
    await userEvent.type(screen.getByLabelText("Business name"), "Ruwan Pet Care");
    await userEvent.type(screen.getByLabelText("City"), "Matara");
    await userEvent.selectOptions(screen.getByLabelText("Service type"), "Daycare");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(state.auth.register).toHaveBeenCalledWith(expect.objectContaining({ role: "provider", businessName: "Ruwan Pet Care", city: "Matara", providerType: "Daycare" }));
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/provider"));
  });
  it("switches account type with the tabs", async () => {
    render(<Register />);
    await userEvent.click(screen.getByRole("tab", { name: /Care provider/ }));
    expect(screen.getByLabelText("Business name")).toBeInTheDocument();
  });
  it("blocks mismatched passwords", async () => {
    render(<Register />);
    await fillCommon("secret1234", "different12");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Passwords do not match");
    expect(state.auth.register).not.toHaveBeenCalled();
  });
  it("shows server errors such as a duplicate email", async () => {
    state.auth.register.mockImplementation(async () => { throw new Error("Email already registered"); });
    render(<Register />);
    await fillCommon();
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Email already registered");
    expect(nav.push).not.toHaveBeenCalled();
  });

  describe("pet trainer registration", () => {
    beforeEach(() => { nav.search = new URLSearchParams("role=trainer"); });
    it("opens the trainer form with individual/company choice", () => {
      render(<Register />);
      expect(screen.getByLabelText("I am registering as")).toBeInTheDocument();
      expect(screen.getByLabelText("Trainer or company name")).toBeInTheDocument();
      expect(screen.queryByLabelText("Service type")).not.toBeInTheDocument();
    });
    it("registers a training company and goes to /trainer", async () => {
      state.auth.register.mockResolvedValue({ role: "trainer" });
      render(<Register />);
      await fillCommon();
      await userEvent.selectOptions(screen.getByLabelText("I am registering as"), "company");
      await userEvent.type(screen.getByLabelText("Trainer or company name"), "Pawfect Academy");
      await userEvent.type(screen.getByLabelText("City"), "Colombo");
      await userEvent.click(screen.getByRole("button", { name: "Create account" }));
      expect(state.auth.register).toHaveBeenCalledWith(expect.objectContaining({ role: "trainer", trainerKind: "company", businessName: "Pawfect Academy", city: "Colombo" }));
      await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/trainer"));
    });
    it("registers an individual trainer by default", async () => {
      state.auth.register.mockResolvedValue({ role: "trainer" });
      render(<Register />);
      await fillCommon();
      await userEvent.click(screen.getByRole("button", { name: "Create account" }));
      expect(state.auth.register).toHaveBeenCalledWith(expect.objectContaining({ role: "trainer", trainerKind: "individual" }));
    });
    it("is reachable from the tabs", async () => {
      nav.search = new URLSearchParams();
      render(<Register />);
      await userEvent.click(screen.getByRole("tab", { name: /Pet trainer/ }));
      expect(screen.getByLabelText("Trainer or company name")).toBeInTheDocument();
    });
  });

  describe("clinic / pet shop registration", () => {
    beforeEach(() => { nav.search = new URLSearchParams("role=business"); });
    it("opens the business form", () => {
      render(<Register />);
      expect(screen.getByLabelText("I am registering a")).toBeInTheDocument();
      expect(screen.getByLabelText("Clinic or shop name")).toBeInTheDocument();
      expect(screen.queryByLabelText("Service type")).not.toBeInTheDocument();
    });
    it("registers a pet shop and goes to /business", async () => {
      state.auth.register.mockResolvedValue({ role: "business" });
      render(<Register />);
      await fillCommon();
      await userEvent.selectOptions(screen.getByLabelText("I am registering a"), "shop");
      await userEvent.type(screen.getByLabelText("Clinic or shop name"), "Pet Pantry");
      await userEvent.type(screen.getByLabelText("City"), "Kandy");
      await userEvent.click(screen.getByRole("button", { name: "Create account" }));
      expect(state.auth.register).toHaveBeenCalledWith(expect.objectContaining({ role: "business", placeKind: "shop", businessName: "Pet Pantry", city: "Kandy" }));
      await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/business"));
    });
    it("defaults to a clinic", async () => {
      state.auth.register.mockResolvedValue({ role: "business" });
      render(<Register />);
      await fillCommon();
      await userEvent.type(screen.getByLabelText("Clinic or shop name"), "City Vet");
      await userEvent.click(screen.getByRole("button", { name: "Create account" }));
      expect(state.auth.register).toHaveBeenCalledWith(expect.objectContaining({ placeKind: "clinic" }));
    });
    it("is reachable from the tabs", async () => {
      nav.search = new URLSearchParams();
      render(<Register />);
      await userEvent.click(screen.getByRole("tab", { name: /Clinic \/ Shop/ }));
      expect(screen.getByLabelText("Clinic or shop name")).toBeInTheDocument();
    });
  });
});
