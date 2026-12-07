import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FavoriteButton from "./FavoriteButton";

describe("FavoriteButton", () => {
  it("toggles and remembers the favourite in this browser", async () => {
    const { unmount } = render(<FavoriteButton id="p1" name="Happy Paws" />);
    await userEvent.click(screen.getByRole("button", { name: "Save Happy Paws to favourites" }));
    expect(screen.getByRole("button", { name: "Remove Happy Paws from favourites" })).toHaveAttribute("aria-pressed", "true");
    expect(JSON.parse(localStorage.getItem("pawslk-favourites")!)).toEqual(["p1"]);
    unmount();
    render(<FavoriteButton id="p1" name="Happy Paws" />);
    expect(await screen.findByRole("button", { name: /Remove Happy Paws/ })).toBeInTheDocument();
  });
  it("removes a saved favourite", async () => {
    localStorage.setItem("pawslk-favourites", JSON.stringify(["p1", "p2"]));
    render(<FavoriteButton id="p1" name="A" />);
    await userEvent.click(await screen.findByRole("button", { name: /Remove A/ }));
    expect(JSON.parse(localStorage.getItem("pawslk-favourites")!)).toEqual(["p2"]);
  });
  it("survives corrupt or unavailable storage", async () => {
    localStorage.setItem("pawslk-favourites", "{nope");
    render(<FavoriteButton id="p1" name="A" />);
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    await userEvent.click(screen.getByRole("button", { name: /Save A/ }));
    expect(screen.getByRole("button", { name: /Remove A/ })).toBeInTheDocument();
    spy.mockRestore();
  });
});
