import { API_URL, ApiError, UNAUTHORIZED_EVENT, api, assetUrl, clearToken, getToken, setToken, upload } from "./api";

const reply = (status: number, body?: unknown) => ({ ok: status < 400, status, statusText: "Err", text: async () => (body === undefined ? "" : JSON.stringify(body)), json: async () => body });
const fetchMock = vi.fn();
beforeEach(() => { fetchMock.mockReset(); vi.stubGlobal("fetch", fetchMock); });
afterEach(() => vi.unstubAllGlobals());

describe("token storage", () => {
  it("sets, gets and clears the token", () => {
    setToken("abc"); expect(getToken()).toBe("abc");
    clearToken(); expect(getToken()).toBeNull();
  });
  it("survives blocked storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(getToken()).toBeNull();
    vi.restoreAllMocks();
  });
});

describe("api()", () => {
  it("GETs JSON from the API base URL", async () => {
    fetchMock.mockResolvedValue(reply(200, [{ id: 1 }]));
    expect(await api("/providers")).toEqual([{ id: 1 }]);
    expect(fetchMock.mock.calls[0][0]).toBe(`${API_URL}/providers`);
  });
  it("sends JSON bodies and the bearer token", async () => {
    setToken("tok");
    fetchMock.mockResolvedValue(reply(201, { ok: true }));
    await api("/pets", { method: "POST", body: { name: "x" } });
    const init = fetchMock.mock.calls[0][1];
    expect(init.method).toBe("POST");
    expect(init.body).toBe('{"name":"x"}');
    expect(init.headers).toMatchObject({ authorization: "Bearer tok", "content-type": "application/json" });
  });
  it("handles empty responses", async () => {
    fetchMock.mockResolvedValue(reply(200));
    expect(await api("/x")).toBeNull();
  });
  it("throws ApiError with the server message", async () => {
    fetchMock.mockResolvedValue(reply(409, { message: "No availability" }));
    await expect(api("/bookings", { method: "POST", body: {} })).rejects.toMatchObject({ message: "No availability", status: 409 });
  });
  it("joins validation message arrays", async () => {
    fetchMock.mockResolvedValue(reply(400, { message: ["email must be an email", "password too short"] }));
    await expect(api("/auth/register", { method: "POST", body: {} })).rejects.toThrow("email must be an email, password too short");
  });
  it("reports network failures", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    const err: any = await api("/x").catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(0);
  });
  it("401 with a token clears it and signals logout", async () => {
    setToken("old");
    const onUnauth = vi.fn();
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauth);
    fetchMock.mockResolvedValue(reply(401, { message: "Unauthorized" }));
    await expect(api("/pets")).rejects.toThrow();
    expect(getToken()).toBeNull();
    expect(onUnauth).toHaveBeenCalled();
    window.removeEventListener(UNAUTHORIZED_EVENT, onUnauth);
  });
  it("401 without a token (failed login) does not signal logout", async () => {
    const onUnauth = vi.fn();
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauth);
    fetchMock.mockResolvedValue(reply(401, { message: "Invalid credentials" }));
    await expect(api("/auth/login", { method: "POST", body: {} })).rejects.toThrow("Invalid credentials");
    expect(onUnauth).not.toHaveBeenCalled();
    window.removeEventListener(UNAUTHORIZED_EVENT, onUnauth);
  });
});

describe("upload()", () => {
  it("posts multipart data with the token", async () => {
    setToken("tok");
    fetchMock.mockResolvedValue(reply(201, { url: "/uploads/a.jpg" }));
    expect(await upload(new File(["x"], "a.jpg", { type: "image/jpeg" }))).toEqual({ url: "/uploads/a.jpg" });
    const init = fetchMock.mock.calls[0][1];
    expect(init.body).toBeInstanceOf(FormData);
    expect(init.headers).toEqual({ authorization: "Bearer tok" });
  });
  it("throws the server message on failure", async () => {
    fetchMock.mockResolvedValue(reply(400, { message: "Only images" }));
    await expect(upload(new File(["x"], "a.txt"))).rejects.toThrow("Only images");
  });
});

describe("assetUrl()", () => {
  it("returns undefined for empty values", () => expect(assetUrl(null)).toBeUndefined());
  it("prefixes API-relative uploads with the API host", () => expect(assetUrl("/uploads/a.jpg")).toBe(`${API_URL.replace(/\/api$/, "")}/uploads/a.jpg`));
  it("leaves absolute and data URLs alone", () => {
    expect(assetUrl("https://x.com/a.jpg")).toBe("https://x.com/a.jpg");
    expect(assetUrl("data:image/png;base64,AA")).toBe("data:image/png;base64,AA");
  });
});
