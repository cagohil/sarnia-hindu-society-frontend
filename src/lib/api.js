import { API_URL } from "../config";

const TOKEN_KEY = "adminToken";

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage unavailable */
  }
};

export class ApiError extends Error {
  constructor(status, message, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

// Listeners are told when the server rejects the token (so the dashboard can log out).
const unauthorizedListeners = new Set();
export const onUnauthorized = (fn) => {
  unauthorizedListeners.add(fn);
  return () => unauthorizedListeners.delete(fn);
};

const messageFrom = (data, fallback) =>
  data?.error || data?.errors?.[0]?.msg || (typeof data === "string" && data) || fallback;

/**
 * Small fetch wrapper: JSON in/out, auth header, readable errors.
 * `body` may be a plain object (sent as JSON) or FormData (sent as multipart).
 */
export async function api(path, { method = "GET", body, auth = true, signal } = {}) {
  const headers = {};
  const token = auth ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (body instanceof FormData) payload = body;
  else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_URL}/api${path}`, { method, headers, body: payload, signal });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError(0, "Could not reach the server. Please check your connection.");
  }

  const text = await response.text();
  let data = text;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    /* plain-text response */
  }

  if (!response.ok) {
    if (response.status === 401 && token) unauthorizedListeners.forEach((fn) => fn());
    throw new ApiError(response.status, messageFrom(data, `Request failed (${response.status})`), data);
  }
  return data;
}

api.get = (path, opts) => api(path, { ...opts, method: "GET" });
api.post = (path, body, opts) => api(path, { ...opts, method: "POST", body });
api.put = (path, body, opts) => api(path, { ...opts, method: "PUT", body });
api.del = (path, opts) => api(path, { ...opts, method: "DELETE" });
