import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { fail, routeFetch } from "@/test/helpers";
import { fetchMock, setup, teardown } from "@/test/page";
import PhotoManager from "./PhotoManager";

beforeEach(setup); afterEach(teardown);
const img = (n = "a.jpg") => new File(["x"], n, { type: "image/jpeg" });
const six = Array.from({ length: 6 }, (_, i) => `/uploads/${i}.jpg`);

describe("PhotoManager", () => {
  it("shows the photo count", () => {
    render(<PhotoManager photos={["/uploads/a.jpg"]} onChange={() => {}} />);
    expect(screen.getByText("1 / 6")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Photo 1" })).toBeInTheDocument();
  });
  it("uploads files and adds their URLs", async () => {
    routeFetch(fetchMock, { "POST /uploads": { url: "/uploads/new.jpg" } });
    const onChange = vi.fn();
    render(<PhotoManager photos={["/uploads/a.jpg"]} onChange={onChange} />);
    await userEvent.upload(screen.getByLabelText("Add photos"), img());
    await vi.waitFor(() => expect(onChange).toHaveBeenCalledWith(["/uploads/a.jpg", "/uploads/new.jpg"]));
  });
  it("removes a photo", async () => {
    const onChange = vi.fn();
    render(<PhotoManager photos={["/uploads/a.jpg", "/uploads/b.jpg"]} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Remove photo 1" }));
    expect(onChange).toHaveBeenCalledWith(["/uploads/b.jpg"]);
  });
  it("blocks adding beyond the 6-photo limit", () => {
    render(<PhotoManager photos={six} onChange={() => {}} />);
    expect(screen.getByText("Photo limit reached")).toBeInTheDocument();
    expect(screen.getByLabelText("Add photos")).toBeDisabled();
  });
  it("keeps only as many files as there is room for and says so", async () => {
    routeFetch(fetchMock, { "POST /uploads": { url: "/uploads/new.jpg" } });
    const onChange = vi.fn();
    render(<PhotoManager photos={six.slice(0, 5)} onChange={onChange} />);
    await userEvent.upload(screen.getByLabelText("Add photos"), [img("1.jpg"), img("2.jpg"), img("3.jpg")]);
    await vi.waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(onChange.mock.calls[0][0]).toHaveLength(6);
    expect(fetchMock.mock.calls.filter((c) => c[1]?.method === "POST")).toHaveLength(1);
    expect(await screen.findByRole("alert")).toHaveTextContent("Only 6 photos are allowed");
  });
  it("shows upload errors and keeps existing photos", async () => {
    routeFetch(fetchMock, { "POST /uploads": fail(400, "Only jpeg, png, webp, heic images and mp4 video are allowed") });
    const onChange = vi.fn();
    render(<PhotoManager photos={[]} onChange={onChange} />);
    await userEvent.upload(screen.getByLabelText("Add photos"), img());
    expect(await screen.findByRole("alert")).toHaveTextContent("Only jpeg");
    expect(onChange).not.toHaveBeenCalled();
  });
  it("still reports skipped files when the browser clears the input right after selection", async () => {
    routeFetch(fetchMock, { "POST /uploads": { url: "/uploads/new.jpg" } });
    render(<PhotoManager photos={[]} onChange={() => {}} />);
    const input = screen.getByLabelText("Add photos") as HTMLInputElement;
    const files = Array.from({ length: 7 }, (_, i) => img(`${i}.jpg`));
    // A live FileList: emptied as soon as the handler resets the input value.
    const live: File[] = [...files];
    Object.defineProperty(input, "files", { configurable: true, get: () => Object.assign(live, { item: (i: number) => live[i] }) });
    const { fireEvent } = await import("@testing-library/react");
    fireEvent.change(input);
    live.length = 0;
    expect(await screen.findByRole("alert")).toHaveTextContent("Only 6 photos are allowed");
  });
});
