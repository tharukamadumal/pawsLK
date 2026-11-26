import { render, screen } from "@testing-library/react";
import { provider } from "@/test/helpers";
import ProviderCard from "./ProviderCard";

describe("ProviderCard", () => {
  it("shows provider details and links to the profile", () => {
    render(<ProviderCard p={provider() as any} />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/providers/p1");
    expect(screen.getByText("Happy Tails")).toBeInTheDocument();
    expect(screen.getByText("Boarding · Colombo")).toBeInTheDocument();
    expect(screen.getByText("Dogs")).toBeInTheDocument();
    expect(screen.getByText("LKR 3,500")).toBeInTheDocument();
    expect(screen.getByText("✓ Verified")).toBeInTheDocument();
  });
  it("shows the social profile icons without breaking the link to the page", () => {
    render(<ProviderCard p={provider({ socialLinks: { facebook: 'https://facebook.com/x', instagram: 'https://instagram.com/x' } }) as any} />);
    expect(screen.getByRole("link", { name: "Happy Tails on Facebook" })).toHaveAttribute("href", "https://facebook.com/x");
    expect(screen.getByRole("link", { name: "Happy Tails on Instagram" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Happy Tails" })).toHaveAttribute("href", "/providers/p1");
    expect(document.querySelector("a a")).toBeNull();
  });
  it("shows no icons when there are no social profiles", () => {
    render(<ProviderCard p={provider({ socialLinks: {} }) as any} />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});
