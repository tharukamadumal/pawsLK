import { render, screen } from "@testing-library/react";
import { place } from "@/test/helpers";
import PlaceCard from "./PlaceCard";

const monday10am = new Date("2026-11-02T10:00:00");

describe("PlaceCard", () => {
  it("shows the place and links to its page", () => {
    render(<PlaceCard p={place() as any} now={monday10am} />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/places/pl1");
    expect(screen.getByText("City Vet")).toBeInTheDocument();
    expect(screen.getByText("Animal clinic · Colombo")).toBeInTheDocument();
    expect(screen.getByText("Vaccinations · Surgery")).toBeInTheDocument();
    expect(screen.getByText("Walk-in")).toBeInTheDocument();
    expect(screen.getByText("Open now")).toBeInTheDocument();
  });
  it("shows the first photo when there is one, else the emoji", () => {
    const { rerender } = render(<PlaceCard p={place({ photos: ["/uploads/a.jpg"] }) as any} now={monday10am} />);
    expect(screen.getByRole("img", { name: "City Vet photo" })).toBeInTheDocument();
    rerender(<PlaceCard p={place() as any} now={monday10am} />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("🏥")).toBeInTheDocument();
  });
  it("labels shops, appointments and closed state", () => {
    render(<PlaceCard p={place({ kind: "shop", appointmentRequired: true }) as any} now={new Date("2026-11-02T22:00:00")} />);
    expect(screen.getByText("Pet shop · Colombo")).toBeInTheDocument();
    expect(screen.getByText("By appointment")).toBeInTheDocument();
    expect(screen.getByText("Closed now")).toBeInTheDocument();
  });
  it("shows the social profile icons without breaking the link to the page", () => {
    render(<PlaceCard p={place({ socialLinks: { facebook: 'https://facebook.com/x', instagram: 'https://instagram.com/x' } }) as any} />);
    expect(screen.getByRole("link", { name: "City Vet on Facebook" })).toHaveAttribute("href", "https://facebook.com/x");
    expect(screen.getByRole("link", { name: "City Vet on Instagram" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "City Vet" })).toHaveAttribute("href", "/places/pl1");
    expect(document.querySelector("a a")).toBeNull();
  });
  it("shows no icons when there are no social profiles", () => {
    render(<PlaceCard p={place({ socialLinks: {} }) as any} />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});
