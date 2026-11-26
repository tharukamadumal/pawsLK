import { render, screen } from "@testing-library/react";
import { trainer } from "@/test/helpers";
import TrainerCard from "./TrainerCard";

describe("TrainerCard", () => {
  it("shows trainer details and links to the profile", () => {
    render(<TrainerCard t={trainer() as any} />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/trainers/t1");
    expect(screen.getByText("Pawfect Academy")).toBeInTheDocument();
    expect(screen.getByText("Training company · Colombo")).toBeInTheDocument();
    expect(screen.getByText("Obedience")).toBeInTheDocument();
    expect(screen.getByText("LKR 4,500")).toBeInTheDocument();
    expect(screen.getByText(/At centre, Online/)).toBeInTheDocument();
  });
  it("labels individuals and shows at most three programmes", () => {
    render(<TrainerCard t={trainer({ kind: "individual", specialties: ["A", "B", "C", "D"] }) as any} />);
    expect(screen.getByText(/Individual trainer/)).toBeInTheDocument();
    expect(screen.queryByText("D")).not.toBeInTheDocument();
  });
  it("shows the social profile icons without breaking the link to the page", () => {
    render(<TrainerCard t={trainer({ socialLinks: { facebook: 'https://facebook.com/x', instagram: 'https://instagram.com/x' } }) as any} />);
    expect(screen.getByRole("link", { name: "Pawfect Academy on Facebook" })).toHaveAttribute("href", "https://facebook.com/x");
    expect(screen.getByRole("link", { name: "Pawfect Academy on Instagram" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Pawfect Academy" })).toHaveAttribute("href", "/trainers/t1");
    expect(document.querySelector("a a")).toBeNull();
  });
  it("shows no icons when there are no social profiles", () => {
    render(<TrainerCard t={trainer({ socialLinks: {} }) as any} />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});
