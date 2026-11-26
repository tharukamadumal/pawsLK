import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { authState, fail, pet, routeFetch } from "@/test/helpers";
import { auth, fetchMock, setup, teardown } from "@/test/page";
import Pets from "./page";

vi.mock("@/lib/auth", () => ({ useAuth: () => auth.current }));
beforeEach(setup); afterEach(teardown);

describe("Owner pets", () => {
  it("lists pets with their details", async () => {
    routeFetch(fetchMock, { "/pets": [pet({ allergies: "Chicken" })] });
    render(<Pets />);
    expect(await screen.findByRole("heading", { name: "Bruno" })).toBeInTheDocument();
    expect(screen.getByText("Chicken")).toBeInTheDocument();
    expect(screen.getByText("Vaccinated")).toBeInTheDocument();
  });
  it("hides the add button from guests", async () => {
    auth.current = authState("guest");
    routeFetch(fetchMock, { "/pets": [pet()] });
    render(<Pets />);
    await screen.findByText("Bruno");
    expect(screen.queryByRole("button", { name: "+ Add pet" })).not.toBeInTheDocument();
  });
  it("saves a new pet with the right emoji and refreshes the list", async () => {
    routeFetch(fetchMock, { "/pets": [], "POST /pets": { id: "n" } });
    render(<Pets />);
    await userEvent.click(await screen.findByRole("button", { name: "+ Add pet" }));
    await userEvent.type(screen.getByLabelText("Name"), "Luna");
    await userEvent.selectOptions(screen.getByLabelText("Species"), "Cat");
    await userEvent.click(screen.getByLabelText(/Vaccinations/));
    await userEvent.click(screen.getByRole("button", { name: "Save pet" }));
    await screen.findByRole("button", { name: "+ Add pet" });
    const body = JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "POST")![1].body);
    expect(body).toMatchObject({ name: "Luna", species: "Cat", emoji: "🐈", vaccinated: true });
  });
  it("keeps breed disabled until a species is chosen", async () => {
    routeFetch(fetchMock, { "/pets": [] });
    render(<Pets />);
    await userEvent.click(await screen.findByRole("button", { name: "+ Add pet" }));
    expect(screen.getByLabelText("Breed")).toBeDisabled();
    expect(screen.getByLabelText("Breed name")).toBeDisabled();
  });
  it("loads dog and cat breed lists by species", async () => {
    routeFetch(fetchMock, { "/pets": [] });
    render(<Pets />);
    await userEvent.click(await screen.findByRole("button", { name: "+ Add pet" }));
    await userEvent.selectOptions(screen.getByLabelText("Species"), "Dog");
    expect(screen.getByLabelText("Breed")).toBeEnabled();
    expect(screen.getByRole("option", { name: "Beagle" })).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Species"), "Cat");
    expect(screen.getByRole("option", { name: "Maine Coon" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Beagle" })).not.toBeInTheDocument();
  });
  it("saves the breed picked from the list", async () => {
    routeFetch(fetchMock, { "/pets": [], "POST /pets": { id: "n" } });
    render(<Pets />);
    await userEvent.click(await screen.findByRole("button", { name: "+ Add pet" }));
    await userEvent.type(screen.getByLabelText("Name"), "Rex");
    await userEvent.selectOptions(screen.getByLabelText("Species"), "Dog");
    await userEvent.selectOptions(screen.getByLabelText("Breed"), "Beagle");
    expect(screen.getByLabelText("Breed name")).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Save pet" }));
    await screen.findByRole("button", { name: "+ Add pet" });
    const body = JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "POST")![1].body);
    expect(body.breed).toBe("Beagle");
  });
  it("enables the textbox for Other and saves the typed breed", async () => {
    routeFetch(fetchMock, { "/pets": [], "POST /pets": { id: "n" } });
    render(<Pets />);
    await userEvent.click(await screen.findByRole("button", { name: "+ Add pet" }));
    await userEvent.type(screen.getByLabelText("Name"), "Rex");
    await userEvent.selectOptions(screen.getByLabelText("Species"), "Dog");
    await userEvent.selectOptions(screen.getByLabelText("Breed"), "Other");
    await userEvent.type(screen.getByLabelText("Breed name"), "Indian Pariah");
    await userEvent.click(screen.getByRole("button", { name: "Save pet" }));
    await screen.findByRole("button", { name: "+ Add pet" });
    const body = JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "POST")![1].body);
    expect(body.breed).toBe("Indian Pariah");
  });
  it("lets the user type the breed when species is Other", async () => {
    routeFetch(fetchMock, { "/pets": [], "POST /pets": { id: "n" } });
    render(<Pets />);
    await userEvent.click(await screen.findByRole("button", { name: "+ Add pet" }));
    await userEvent.type(screen.getByLabelText("Name"), "Kiwi");
    await userEvent.selectOptions(screen.getByLabelText("Species"), "Other");
    expect(screen.getByLabelText("Breed")).toBeDisabled();
    await userEvent.type(screen.getByLabelText("Breed name"), "Parrot");
    await userEvent.click(screen.getByRole("button", { name: "Save pet" }));
    await screen.findByRole("button", { name: "+ Add pet" });
    const body = JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "POST")![1].body);
    expect(body).toMatchObject({ species: "Other", breed: "Parrot" });
  });
  it("uploads the photo first and saves its URL", async () => {
    routeFetch(fetchMock, { "/pets": [], "POST /uploads": { url: "/uploads/a.jpg" }, "POST /pets": { id: "n" } });
    render(<Pets />);
    await userEvent.click(await screen.findByRole("button", { name: "+ Add pet" }));
    await userEvent.type(screen.getByLabelText("Name"), "Rex");
    await userEvent.upload(screen.getByLabelText("Pet photo"), new File(["x"], "a.jpg", { type: "image/jpeg" }));
    await userEvent.click(screen.getByRole("button", { name: "Save pet" }));
    await screen.findByRole("button", { name: "+ Add pet" });
    const post = fetchMock.mock.calls.find((c) => c[0].endsWith("/pets") && c[1]?.method === "POST")!;
    expect(JSON.parse(post[1].body).photoUrl).toBe("/uploads/a.jpg");
  });
  it("shows an error when saving fails", async () => {
    routeFetch(fetchMock, { "/pets": [], "POST /pets": fail(400, "name should not be empty") });
    render(<Pets />);
    await userEvent.click(await screen.findByRole("button", { name: "+ Add pet" }));
    await userEvent.type(screen.getByLabelText("Name"), "x");
    await userEvent.click(screen.getByRole("button", { name: "Save pet" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("name should not be empty");
  });
});
