import { act, render, screen } from "@testing-library/react";
import { AnimatedCounter, Reveal } from "./motion";

describe("motion", () => {
  const origIO = globalThis.IntersectionObserver;

  afterEach(() => {
    globalThis.IntersectionObserver = origIO;
    vi.restoreAllMocks();
  });

  it("Reveal renders immediately when IntersectionObserver is unavailable", () => {
    // @ts-expect-error simulating environment without IntersectionObserver
    delete globalThis.IntersectionObserver;
    const { container } = render(<Reveal delay={150}>Hello motion</Reveal>);
    expect(screen.getByText("Hello motion")).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass("opacity-100");
    expect(container.firstElementChild).toHaveStyle({ transitionDelay: "150ms" });
  });

  it("Reveal transitions from hidden to visible when IntersectionObserver intersects", () => {
    let callback: IntersectionObserverCallback = () => {};
    const disconnect = vi.fn();
    globalThis.IntersectionObserver = class {
      constructor(cb: IntersectionObserverCallback) { callback = cb; }
      observe = vi.fn();
      disconnect = disconnect;
    } as any;

    const { container } = render(<Reveal>Scroll item</Reveal>);
    expect(container.firstElementChild).toHaveClass("opacity-0");

    act(() => {
      callback([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver);
    });
    expect(container.firstElementChild).toHaveClass("opacity-0");

    act(() => {
      callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    });
    expect(container.firstElementChild).toHaveClass("opacity-100");
    expect(disconnect).toHaveBeenCalled();
  });

  it("AnimatedCounter animates numbers with commas, decimals and suffixes on intersection", () => {
    let callback: IntersectionObserverCallback = () => {};
    globalThis.IntersectionObserver = class {
      constructor(cb: IntersectionObserverCallback) { callback = cb; }
      observe = vi.fn();
      disconnect = vi.fn();
    } as any;

    let now = 100;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((cb) => {
      frames.push(cb);
      return frames.length;
    });

    const { container } = render(<AnimatedCounter value="1,200+" duration={1000} />);
    expect(screen.getByLabelText("1,200+")).toBeInTheDocument();

    // Non-intersecting entry is ignored
    act(() => {
      callback([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver);
    });
    expect(frames).toHaveLength(0);

    // Intersecting entry starts animation loop
    act(() => {
      callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    });
    expect(frames).toHaveLength(1);

    // Mid-way frame (50% of 1000ms)
    act(() => {
      now = 600;
      frames.shift()!(now);
    });
    expect(container.querySelector("[aria-hidden='true']")?.textContent).toBe("1,050+");

    // Final frame (100% of 1000ms)
    act(() => {
      now = 1200;
      frames.shift()!(now);
    });
    expect(container.querySelector("[aria-hidden='true']")?.textContent).toBe("1,200+");
  });

  it("AnimatedCounter handles decimals and non-numeric strings gracefully", () => {
    // @ts-expect-error simulating environment without IntersectionObserver
    delete globalThis.IntersectionObserver;
    const { rerender } = render(<AnimatedCounter value="4.8★" />);
    expect(screen.getByLabelText("4.8★")).toBeInTheDocument();
    rerender(<AnimatedCounter value="N/A" />);
    expect(screen.getByLabelText("N/A")).toBeInTheDocument();
  });
});
