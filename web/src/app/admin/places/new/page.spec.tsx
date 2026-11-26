import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { calls, fail, routeFetch } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import { nav } from "@/test/setup";
import NewPlace from "./page";

beforeEach(setup); afterEach(teardown);

describe("Admin: add a clinic or shop", () => {
  it("publishes a listing and returns to the console", async () => {
    routeFetch(fetchMock, { "POST /admin/places": { id: "x" } });
    render(<NewPlace />);
    await userEvent.type(screen.getByLabelText("Name"), "Admin Vet");
    await userEvent.type(screen.getByLabelText("City"), "Matara");
    await userEvent.click(screen.getByRole("button", { name: "Publish listing" }));
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/admin"));
    expect(calls(fetchMock)).toContain("POST /admin/places");
    expect(JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === "POST")![1].body)).toMatchObject({ name: "Admin Vet", city: "Matara", kind: "clinic" });
  });
  it("shows API errors and stays on the page", async () => {
    routeFetch(fetchMock, { "POST /admin/places": fail(400, "name should not be empty") });
    render(<NewPlace />);
    await userEvent.type(screen.getByLabelText("Name"), "x");
    await userEvent.click(screen.getByRole("button", { name: "Publish listing" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("name should not be empty");
    expect(nav.push).not.toHaveBeenCalled();
  });
});
