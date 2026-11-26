import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authState } from "@/test/helpers";
import { nav } from "@/test/setup";
import Login from "./page";

const state = vi.hoisted(() => ({ auth: null as any }));
vi.mock("@/lib/auth", async (orig) => ({ ...(await orig<typeof import("@/lib/auth")>()), useAuth: () => state.auth }));

beforeEach(() => { state.auth = authState(null); });
const tab = (name: RegExp) => userEvent.click(screen.getByRole("tab", { name }));
const fill = async (email: string, pw: string) => {
  await userEvent.type(screen.getByLabelText("Email"), email);
  await userEvent.type(screen.getByLabelText("Password"), pw);
};

describe("Login page", () => {
  it("offers the six login modes", () => {
    render(<Login />);
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["🐶Pet owner", "🏡Care provider", "🎓Pet trainer", "🏥Clinic / Shop", "👀Guest", "🛡️Admin"]);
  });
  it("owner tab signs in expecting an owner and goes to /owner", async () => {
    state.auth.login.mockResolvedValue({ role: "owner" });
    render(<Login />);
    await fill("o@x.com", "pw12345678");
    await userEvent.click(screen.getByRole("button", { name: /Sign in as pet owner/ }));
    expect(state.auth.login).toHaveBeenCalledWith("o@x.com", "pw12345678", "owner");
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/owner"));
  });
  it("provider tab expects a provider and goes to /provider", async () => {
    state.auth.login.mockResolvedValue({ role: "provider" });
    render(<Login />);
    await tab(/Care provider/);
    await fill("p@x.com", "pw12345678");
    await userEvent.click(screen.getByRole("button", { name: /Sign in as care provider/ }));
    expect(state.auth.login).toHaveBeenCalledWith("p@x.com", "pw12345678", "provider");
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/provider"));
  });
  it("trainer tab expects a trainer and goes to /trainer", async () => {
    state.auth.login.mockResolvedValue({ role: "trainer" });
    render(<Login />);
    await tab(/Pet trainer/);
    await fill("t@x.com", "pw12345678");
    await userEvent.click(screen.getByRole("button", { name: /Sign in as pet trainer/ }));
    expect(state.auth.login).toHaveBeenCalledWith("t@x.com", "pw12345678", "trainer");
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/trainer"));
  });
  it("clinic / shop tab expects a business account and goes to /business", async () => {
    state.auth.login.mockResolvedValue({ role: "business" });
    render(<Login />);
    await tab(/Clinic \/ Shop/);
    await fill("b@x.com", "pw12345678");
    await userEvent.click(screen.getByRole("button", { name: /Sign in as clinic \/ shop/ }));
    expect(state.auth.login).toHaveBeenCalledWith("b@x.com", "pw12345678", "business");
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/business"));
  });
  it("admin tab has no register link and goes to /admin", async () => {
    state.auth.login.mockResolvedValue({ role: "admin" });
    render(<Login />);
    await tab(/Admin/);
    expect(screen.queryByText(/Create a/)).not.toBeInTheDocument();
    await fill("a@x.com", "pw12345678");
    await userEvent.click(screen.getByRole("button", { name: /Sign in as admin/ }));
    expect(state.auth.login).toHaveBeenCalledWith("a@x.com", "pw12345678", "admin");
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/admin"));
  });
  it("guest tab needs no credentials", async () => {
    state.auth.guest.mockResolvedValue({ role: "guest" });
    render(<Login />);
    await tab(/Guest/);
    expect(screen.queryByLabelText("Email")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Continue as guest" }));
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/owner"));
  });
  it("shows server errors and stays on the page", async () => {
    state.auth.login.mockImplementation(async () => { throw new Error("Invalid credentials"); });
    render(<Login />);
    await fill("o@x.com", "wrongwrong");
    await userEvent.click(screen.getByRole("button", { name: /Sign in/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials");
    expect(nav.push).not.toHaveBeenCalled();
  });
  it("clears the error when switching tabs", async () => {
    state.auth.login.mockImplementation(async () => { throw new Error("nope"); });
    render(<Login />);
    await fill("o@x.com", "wrongwrong");
    await userEvent.click(screen.getByRole("button", { name: /Sign in/ }));
    await screen.findByRole("alert");
    await tab(/Care provider/);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
  it("links to registration with the chosen role", async () => {
    render(<Login />);
    expect(screen.getByRole("link", { name: /Create a pet owner account/ })).toHaveAttribute("href", "/register?role=owner");
    await tab(/Care provider/);
    expect(screen.getByRole("link", { name: /Create a care provider account/ })).toHaveAttribute("href", "/register?role=provider");
    await tab(/Pet trainer/);
    expect(screen.getByRole("link", { name: /Create a pet trainer account/ })).toHaveAttribute("href", "/register?role=trainer");
    await tab(/Clinic \/ Shop/);
    expect(screen.getByRole("link", { name: /Create a clinic \/ shop account/ })).toHaveAttribute("href", "/register?role=business");
  });
});
