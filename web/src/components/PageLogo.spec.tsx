import { render, screen } from "@testing-library/react";
import PageLogo from "./PageLogo";
import { InShellContext } from "./shell-context";

describe("PageLogo", () => {
  it("shows the logo on bare pages", () => {
    render(<PageLogo />);
    expect(screen.getByText("Paws")).toBeInTheDocument();
  });
  it("hides it inside the signed-in shell", () => {
    render(<InShellContext.Provider value><PageLogo /></InShellContext.Provider>);
    expect(screen.queryByText("Paws")).not.toBeInTheDocument();
  });
});
