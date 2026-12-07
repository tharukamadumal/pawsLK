import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Gallery from "./Gallery";

describe("Gallery", () => {
  it("shows a placeholder when there are no photos", () => {
    render(<Gallery photos={[]} name="City Vet" />);
    expect(screen.getByText("No photos yet")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
  it("shows a single photo without thumbnails", () => {
    render(<Gallery photos={["/uploads/a.jpg"]} name="City Vet" />);
    expect(screen.getByRole("img", { name: "City Vet photo 1 of 1" })).toHaveAttribute("src", expect.stringContaining("/uploads/a.jpg"));
    expect(screen.queryByRole("button", { name: /Show photo/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "View photos full size" })).toHaveTextContent("Enlarge");
  });
  it("switches the large photo from the thumbnails", async () => {
    render(<Gallery photos={["/uploads/a.jpg", "/uploads/b.jpg", "/uploads/c.jpg"]} name="City Vet" />);
    expect(screen.getByRole("img", { name: "City Vet photo 1 of 3" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Show photo 3" }));
    expect(screen.getByRole("img", { name: "City Vet photo 3 of 3" })).toHaveAttribute("src", expect.stringContaining("c.jpg"));
    expect(screen.getByRole("button", { name: "Show photo 3" })).toHaveAttribute("aria-current", "true");
  });
  it("stays valid when photos are removed", async () => {
    const { rerender } = render(<Gallery photos={["/uploads/a.jpg", "/uploads/b.jpg"]} name="X" />);
    await userEvent.click(screen.getByRole("button", { name: "Show photo 2" }));
    rerender(<Gallery photos={["/uploads/a.jpg"]} name="X" />);
    expect(screen.getByRole("img", { name: "X photo 1 of 1" })).toBeInTheDocument();
  });
  it("opens a lightbox, pages through photos with buttons and arrow keys, and closes", async () => {
    render(<Gallery photos={["/uploads/a.jpg", "/uploads/b.jpg", "/uploads/c.jpg"]} name="City Vet" />);
    await userEvent.click(screen.getByRole("button", { name: "View photos full size" }));
    const dialog = screen.getByRole("dialog", { name: "City Vet photos" });
    expect(dialog.querySelector("img")).toHaveAttribute("alt", "City Vet photo 1 of 3 (full size)");
    await userEvent.click(screen.getByRole("button", { name: "Next photo" }));
    expect(dialog.querySelector("img")).toHaveAttribute("src", expect.stringContaining("b.jpg"));
    await userEvent.click(screen.getByRole("button", { name: "Previous photo" }));
    await userEvent.click(screen.getByRole("button", { name: "Previous photo" }));
    expect(dialog.querySelector("img")).toHaveAttribute("src", expect.stringContaining("c.jpg"));
    await userEvent.keyboard("{ArrowRight}");
    expect(dialog.querySelector("img")).toHaveAttribute("src", expect.stringContaining("a.jpg"));
    await userEvent.keyboard("{ArrowLeft}");
    expect(dialog.querySelector("img")).toHaveAttribute("src", expect.stringContaining("c.jpg"));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("hides lightbox arrows for a single photo", async () => {
    render(<Gallery photos={["/uploads/a.jpg"]} name="X" />);
    await userEvent.click(screen.getByRole("button", { name: "View photos full size" }));
    expect(screen.queryByRole("button", { name: "Next photo" })).not.toBeInTheDocument();
  });
});
