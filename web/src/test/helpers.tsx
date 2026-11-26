import type { Role, SessionUser } from "@/lib/auth";

/** Minimal fetch Response stand-in. */
export const reply = (status: number, body?: unknown) => ({
  ok: status < 400, status, statusText: "Err", text: async () => (body === undefined ? "" : JSON.stringify(body)), json: async () => body,
});

export const sessionUser = (role: Role = "owner", over: Partial<SessionUser> = {}): SessionUser => ({ id: "u1", name: "Sam Silva", email: "sam@x.com", role, ...over });

/** Shape returned by the mocked useAuth(). */
export const authState = (role: Role | null = "owner", over: Record<string, unknown> = {}) => ({
  user: role ? sessionUser(role) : null, ready: true, readOnly: role === "guest",
  login: vi.fn(), register: vi.fn(), guest: vi.fn(), logout: vi.fn(), ...over,
});

/** Marks a route as failing with an HTTP error. */
export const fail = (status: number, message: string) => ({ __fail: true, status, message });

/**
 * Stubs fetch with a route table. Keys are "METHOD /path" ("GET" may be omitted; query strings count);
 * values are response data, a function of the parsed body, or fail(status, message).
 */
export function routeFetch(fetchMock: ReturnType<typeof vi.fn>, routes: Record<string, unknown>) {
  fetchMock.mockImplementation(async (url: string, init: { method?: string; body?: unknown } = {}) => {
    const path = url.replace(/^https?:\/\/[^/]+\/api/, "");
    const method = init.method ?? "GET";
    const hit = routes[`${method} ${path}`] ?? (method === "GET" ? routes[path] : undefined);
    if (hit === undefined) return reply(404, { message: `Unmocked: ${method} ${path}` });
    const data = typeof hit === "function" ? hit(typeof init.body === "string" ? JSON.parse(init.body) : init.body) : hit;
    return data && (data as { __fail?: boolean }).__fail ? reply((data as { status: number }).status, { message: (data as { message: string }).message }) : reply(200, data);
  });
}

/** Calls made to the stub, as "METHOD /path". */
export const calls = (fetchMock: ReturnType<typeof vi.fn>) =>
  fetchMock.mock.calls.map((c) => `${(c[1] as { method?: string } | undefined)?.method ?? "GET"} ${(c[0] as string).replace(/^https?:\/\/[^/]+\/api/, "")}`);

/** Shared listing details (photos, hours, location…) with nothing filled in. */
export const details = (over = {}) => ({ photos: [], phones: [], address: "", lat: null, lng: null, openingHours: {}, holidays: [], appointmentRequired: false, socialLinks: {}, ...over });

export const provider = (over = {}) => ({
  ...details(),
  id: "p1", name: "Happy Tails", type: "Boarding", city: "Colombo", price: 3500, rating: 4.9, reviews: 12, emoji: "🏡",
  services: ["Overnight boarding"], species: ["Dogs"], about: "Nice place", cancellation: "Free up to 48h", capacity: 5, status: "approved", ...over,
});
export const pet = (over = {}) => ({ id: "pet1", name: "Bruno", species: "Dog", breed: "Lab", age: "4 yrs", weight: "29 kg", emoji: "🐕", vaccinated: true, allergies: "", medication: "", feeding: "", vet: "", notes: "", photoUrl: null, ...over });
export const booking = (over = {}) => ({
  id: "b1", ownerId: "u1", providerId: "p1", petId: "pet1", service: "Overnight boarding", fromDate: "2026-11-02", toDate: "2026-11-05",
  status: "requested", notes: "", total: 10500, paid: false, provider: provider(), pet: pet(), owner: { id: "u1", name: "Olive Owner", email: "o@x.com", phone: null }, ...over,
});

export const trainer = (over = {}) => ({
  ...details({ address: "42 Havelock Rd" }),
  id: "t1", name: "Pawfect Academy", kind: "company", city: "Colombo", emoji: "🏫", about: "Great training", specialties: ["Obedience", "Puppy training"],
  species: ["Dogs"], modes: ["At centre", "Online"], experienceYears: 12, certifications: "CPDT-KA", languages: ["English", "Sinhala"], pricePerSession: 4500, sessionMinutes: 60,
  rating: 4.9, reviews: 96, status: "approved", ...over,
});
export const training = (over = {}) => ({
  id: "tb1", ownerId: "u1", trainerId: "t1", petId: "pet1", programme: "Obedience", mode: "At centre", startDate: "2026-11-10", sessions: 4, notes: "", status: "requested", total: 18000, paid: false,
  trainer: trainer(), pet: pet(), owner: { id: "u1", name: "Olive Owner", email: "o@x.com", phone: "0771234567" }, ...over,
});

export const place = (over = {}) => ({
  ...details({ address: "12 Main St, Colombo", phones: ["+94 11 234 5678"], lat: 6.9271, lng: 79.8612, openingHours: { mon: { open: "09:00", close: "17:00" } } }),
  id: "pl1", kind: "clinic", name: "City Vet", city: "Colombo", emoji: "🏥", about: "Friendly clinic", offerings: ["Vaccinations", "Surgery"], status: "approved", ...over,
});
