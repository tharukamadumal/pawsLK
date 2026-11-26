export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
const TOKEN_KEY = "wmp_token";
export const UNAUTHORIZED_EVENT = "wmp:unauthorized";

// Storage can throw (private mode), so every access is guarded.
export const getToken = () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } };
export const setToken = (t: string) => { try { localStorage.setItem(TOKEN_KEY, t); } catch { /* ignore */ } };
export const clearToken = () => { try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ } };

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

type Opts = { method?: string; body?: unknown };

export async function api<T = unknown>(path: string, { method = "GET", body }: Opts = {}): Promise<T> {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: { ...(body ? { "content-type": "application/json" } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Cannot reach the server. Please try again.", 0);
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    // An expired/invalid session logs the user out; failed logins (no token) just show the error.
    if (res.status === 401 && token) { clearToken(); window.dispatchEvent(new Event(UNAUTHORIZED_EVENT)); }
    const msg = data?.message;
    throw new ApiError(Array.isArray(msg) ? msg.join(", ") : msg ?? res.statusText, res.status);
  }
  return data as T;
}

export async function upload(file: File): Promise<{ url: string }> {
  const form = new FormData();
  form.append("file", file);
  const token = getToken();
  const res = await fetch(`${API_URL}/uploads`, { method: "POST", body: form, headers: token ? { authorization: `Bearer ${token}` } : {} });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.message ?? "Upload failed", res.status);
  return data;
}

/** Uploaded files are served by the API host, not the web app. */
export function assetUrl(u?: string | null) {
  if (!u) return undefined;
  return /^(https?:|data:)/.test(u) ? u : API_URL.replace(/\/api$/, "") + u;
}
